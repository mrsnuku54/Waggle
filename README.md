# Waggle

## Setup

Install dependencies and configure the Supabase project URL and publishable key
as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`.

```
npm install
npm run dev
```

The Vite development server runs at [http://localhost:5173](http://localhost:5173).
The application uses Supabase for its backend; there is no local Express server.

To build and preview the client:

```
npm run build
npm run preview
```

Run tests with `npm test -- --run` and lint with `npm run lint`.

## Supabase notifications and browser push

The notification UI expects the database objects and triggers in
[`supabase/notifications.sql`](./supabase/notifications.sql). Run that file once
in the Supabase SQL Editor. It creates private, owner-scoped notifications and
push-subscription tables, notification triggers for new matches and messages,
and match-chat presence tracking so message alerts are skipped while the
recipient is viewing that chat.

To enable browser/OS push alerts:

1. Generate a VAPID key pair with `npx web-push generate-vapid-keys`.
2. Deploy the Edge Function with `npx supabase functions deploy push-notification`.
   Link the CLI to your Supabase project first if it is not linked already.
3. Set the function secrets in Supabase:
   `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (for example,
   `mailto:you@example.com`), and a random `PUSH_WEBHOOK_SECRET`. Keep the private
   key and webhook secret server-side.
4. Set `VITE_SUPABASE_VAPID_PUBLIC_KEY` to the VAPID public key in the app's
   environment, then restart/redeploy the frontend.
5. In Supabase Database Webhooks, add an **INSERT** webhook for
   `public.notifications` targeting the `push-notification` Edge Function.
   Add Supabase's function secret key header if the dashboard offers it, and
   add the `x-notification-webhook-secret` header with the same value as
   `PUSH_WEBHOOK_SECRET`.
6. Sign in to Waggle, open **Notifications**, and choose **Enable browser
   notifications**. The browser will ask for permission.

Push requires HTTPS in production (localhost is allowed for development) and
works only after each user opts in on each browser/device. The in-app
notification list remains available without push permission.

## Browse pets by location

Browse uses the signed-in owner's saved location to show only pets whose
owners have the same location. To enable the protected server-side filtering,
run [`supabase/browse-location.sql`](./supabase/browse-location.sql) once in
the Supabase SQL Editor. It creates a narrowly scoped RPC function and does not
alter existing tables or RLS policies. Users need a saved location in Settings
before Browse can return pets.

---
[Provide feedback on this repo](https://docs.google.com/forms/d/e/1FAIpQLSfw4FGdWkLwMLlUaNQ8FtP2CTJdGDUv6Xoxrh19zIrJSkvT4Q/viewform?usp=pp_url&entry.1958421517=boilerplate-fullstack)
