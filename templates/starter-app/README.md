# __SITE_NAME__ (app starter)

SvelteKit server app with Supabase auth and database. Neutral structure,
no baked-in design: derive form from the subject material per the
web-creator skill.

## Run locally

1. Start Supabase locally (`supabase init` once, then `supabase start`)
   or create a cloud project. One app, one Supabase project.
2. Run every file in `supabase/migrations/` in order in the SQL Editor,
   or `supabase migration up --local`. Never edit a migration that has
   already run; add a new numbered file.
3. Copy `.env.example` to `.env` and fill the public URL and
   publishable key. Never put the secret/service-role key in the repo.
4. `npm install`, then `npm run dev` (two commands; Windows PowerShell 5.1 rejects `&&`)

## Verify

`npm run verify` — typecheck, tests, build, secret/placeholder scan.
Auth and row-level security behaviour must be verified against a real
Supabase project with two users; the build gate does not claim them.

## CMS (built in, local-first)

`/artikel` and `/artikel/[slug]` read published articles from the
`articles` table; row-level security hides drafts from everyone except
admins. Writing happens at `/dashboard/artikel` behind an explicit
admin role in `article_editors` — promote the first admin with the SQL in
migration 0004. No external CMS account, works fully on a local
Supabase.

Environment variables are declared in `src/env.ts` and read through
`$app/env/public`; SvelteKit 3 does not load `.env` into `process.env`.
Supabase values are validated at startup, including rejecting a secret
key in the public variable.

Email confirmation links land on `/auth/callback`, which exchanges the
PKCE code for a session. Register that URL for every origin in Supabase
Auth > Redirect URLs.

Upgrading an existing database: run new numbered migrations in order;
never edit one that already ran. Migration 0004 namespaces the CMS
tables (`article_editors`, `is_article_admin()`) and carries editors
over from the earlier `profiles` table.

First admin: after registering, promote yourself with the SQL in the
header of migration 0004 (it writes to `article_editors` and ends with `returning id, role`; one admin row means success, no row means that email is not registered yet). Do not run
migration 0003 again on its own after 0004; it would point article
policies back at the old `is_admin()`. Do not install into a Supabase
project another app already uses if it has `profiles` or `is_admin()`
objects; one app, one project.

If the editor opens but every save is rejected after an upgrade, run
migration 0004 once more; an earlier re-run of 0003 alone points article
policies back at the old function. When updating an existing install,
keep your own `.env`; do not overwrite it with the example values.
