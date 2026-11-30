create or replace function public.get_browse_pets(p_swiper_pet_id bigint)
returns setof public.pets
language sql
stable
security definer
set search_path = ''
as $$
  with current_owner as (
    select owners.id, owners.location
    from public.owners
    where owners.auth_id = (select auth.uid())
    limit 1
  )
  select candidate.*
  from current_owner
  join public.pets as swiper_pet
    on swiper_pet.id = p_swiper_pet_id
    and swiper_pet.owner_id = current_owner.id
  join public.pets as candidate
    on candidate.owner_id <> current_owner.id
  join public.owners as candidate_owner
    on candidate_owner.id = candidate.owner_id
    and candidate_owner.location = current_owner.location
  where current_owner.location is not null
    and not exists (
      select 1
      from public.swipes
      where swipes.swiper_pet_id = swiper_pet.id
        and swipes.swiped_pet_id = candidate.id
    )
  order by candidate.created_at asc;
$$;

revoke all on function public.get_browse_pets(bigint) from public, anon;
grant execute on function public.get_browse_pets(bigint) to authenticated;
