# Backend: Supabase (database, auth, dashboard, CMS, checkout)

Read this when the brief needs accounts, stored data, an admin/dashboard,
CMS-managed content, or payments. Foundation chosen by the user:
**Supabase** for database and auth, SvelteKit server as the frame
(`templates/starter-app/`). Stages, each proven by a trial app and a human
verdict before the next: (1) database + auth + dashboard, (2) CMS,
(3) checkout.

## Hard gates

- **Secrets never in repo or chat.** The publishable/anon key is public by
  design and protected by row-level security. The secret/service-role key
  and database password never enter source, `.env.example`, logs, or the
  conversation. Server-only secrets live in the host's environment.
- **RLS on every table, from the first migration.** A table without
  row-level security is a failed build, not a TODO. Policies scope rows to
  their owner (`auth.uid() = user_id`) unless the brief proves public read.
- **Authorization on the server.** Hiding a button is not authorization.
  Every load and action re-checks the validated user (`safeGetSession`,
  which calls `getUser()`), and RLS is the second wall behind it.
- **Migrations are files.** Schema changes ship as SQL migrations in
  `supabase/migrations/`, reviewed before they run. The user runs them in
  the SQL Editor or `supabase db push`; the agent does not silently alter
  a live database.
- **Two-user proof.** Auth/RLS claims require a test with two accounts:
  user B cannot read, edit, or delete user A's rows, proven by trying.
  A green build proves none of this.
- **Local is local.** A `127.0.0.1:54321` Supabase is the user's machine.
  The agent cannot reach it and a public preview cannot talk to it; say
  so, verify the build, and let the runtime proof happen where the
  database actually is. A cloud project is required for deployed proof.
- **Payments last, test mode first.** Checkout ships in the provider's
  test mode by default; live keys and real charges only on the user's
  explicit approval. Webhook handlers verify signatures and are
  idempotent; order state comes from the webhook, never the redirect.

## Shape

- Server client per request in `hooks.server.ts` (`@supabase/ssr`,
  cookie-based session). Browser client only when the UI truly needs
  realtime or direct storage access.
- Form actions for mutations; load functions for reads. No service-role
  client in request paths unless a named operation requires bypassing
  RLS, documented at the call site.
- CMS stage: built into the dashboard on the same Supabase, local-first.
  Articles carry draft/published state; RLS lets the public read
  published rows only and admins manage everything; admin is an explicit
  role in `profiles`, promoted by reviewed SQL, never self-assigned from
  the app. A headless external CMS is a per-project choice when hosting
  and an external editor are actually wanted, not the default.
- Dashboard is a tool surface: the working UI is the material, same
  design rules as any tool page. Density serves the task; no decorative
  stat cards with invented numbers.
