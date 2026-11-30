create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  recipient_owner_id bigint not null references public.owners(id) on delete cascade,
  type text not null check (type in ('message', 'match')),
  match_id bigint not null references public.matches(id) on delete cascade,
  message_id bigint references public.messages(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (
    (type = 'message' and message_id is not null)
    or (type = 'match' and message_id is null)
  )
);

create unique index if not exists notifications_message_recipient_unique
  on public.notifications (recipient_owner_id, message_id)
  where message_id is not null;

create unique index if not exists notifications_match_recipient_unique
  on public.notifications (recipient_owner_id, match_id)
  where type = 'match';

create index if not exists notifications_recipient_created_at_idx
  on public.notifications (recipient_owner_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "Owners can read their notifications" on public.notifications;
create policy "Owners can read their notifications"
  on public.notifications
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.owners
      where owners.id = notifications.recipient_owner_id
        and owners.auth_id = (select auth.uid())
    )
  );

drop policy if exists "Owners can mark their notifications read" on public.notifications;
create policy "Owners can mark their notifications read"
  on public.notifications
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.owners
      where owners.id = notifications.recipient_owner_id
        and owners.auth_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.owners
      where owners.id = notifications.recipient_owner_id
        and owners.auth_id = (select auth.uid())
    )
  );

grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create table if not exists public.push_subscriptions (
  id bigint generated always as identity primary key,
  owner_id bigint not null references public.owners(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  unique (owner_id, endpoint)
);

alter table public.push_subscriptions enable row level security;

drop policy if exists "Owners manage their push subscriptions" on public.push_subscriptions;
create policy "Owners manage their push subscriptions"
  on public.push_subscriptions
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.owners
      where owners.id = push_subscriptions.owner_id
        and owners.auth_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.owners
      where owners.id = push_subscriptions.owner_id
        and owners.auth_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant usage, select on sequence public.push_subscriptions_id_seq to authenticated;

create table if not exists public.chat_presence (
  owner_id bigint not null references public.owners(id) on delete cascade,
  match_id bigint not null references public.matches(id) on delete cascade,
  session_id uuid not null,
  last_seen_at timestamptz not null default now(),
  primary key (owner_id, match_id, session_id)
);

alter table public.chat_presence enable row level security;

drop policy if exists "Owners manage their chat presence" on public.chat_presence;
create policy "Owners manage their chat presence"
  on public.chat_presence
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.owners
      where owners.id = chat_presence.owner_id
        and owners.auth_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.owners
      where owners.id = chat_presence.owner_id
        and owners.auth_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on public.chat_presence to authenticated;

create or replace function public.create_match_notifications()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (
    recipient_owner_id,
    type,
    match_id,
    title,
    body
  )
  select distinct
    participants.owner_id,
    'match',
    new.id,
    'New match!',
    'Your pet matched with ' || participants.other_pet_name || '.'
  from public.pets as pet_one
  join public.pets as pet_two on pet_two.id = new.pet_two_id
  cross join lateral (
    values
      (pet_one.owner_id, pet_two.name),
      (pet_two.owner_id, pet_one.name)
  ) as participants(owner_id, other_pet_name)
  where pet_one.id = new.pet_one_id
    and participants.owner_id is not null
    and pet_one.owner_id <> pet_two.owner_id
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists create_match_notifications on public.matches;
create trigger create_match_notifications
  after insert on public.matches
  for each row
  execute function public.create_match_notifications();

create or replace function public.create_message_notifications()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (
    recipient_owner_id,
    type,
    match_id,
    message_id,
    title,
    body
  )
  select distinct
    pets.owner_id,
    'message',
    new.match_id,
    new.id,
    new.sender_name || ' sent a message',
    left(new.text, 180)
  from public.matches
  join public.pets
    on pets.id in (matches.pet_one_id, matches.pet_two_id)
  where matches.id = new.match_id
    and pets.owner_id <> new.sender_owner_id
    and not exists (
      select 1
      from public.chat_presence
      where chat_presence.owner_id = pets.owner_id
        and chat_presence.match_id = new.match_id
        and chat_presence.last_seen_at > now() - interval '90 seconds'
        and chat_presence.last_seen_at <= now() + interval '10 seconds'
    )
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists create_message_notifications on public.messages;
create trigger create_message_notifications
  after insert on public.messages
  for each row
  execute function public.create_message_notifications();

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;
