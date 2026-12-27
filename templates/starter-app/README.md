# __SITE_NAME__ (app starter)

SvelteKit server app with Supabase auth and database. Neutral structure,
no baked-in design: derive form from the subject material per the
web-creator skill.

## Run locally

On Windows use Command Prompt for every command below: PowerShell blocks
`npm` and `npx` until you allow scripts.

1. Start Supabase locally (needs Docker Desktop; `npx supabase init`
   once, then `npx supabase start`) or create a cloud project. One app,
   one Supabase project.
2. Run all five files in `supabase/migrations/`, 0001 to 0005, in order
   in the SQL Editor, or `npx supabase migration up --local`. Stop at the
   first error; do not run the next file. Use a Supabase project no other
   app uses. The SQL Editor warns about "destructive operations" for
   0001, 0003 and 0004: they only recreate access rules, never tables or
   rows.
3. Copy `.env.example` to `.env` and fill the public URL and
   publishable key. Never put the secret/service-role key in the repo.
4. `npm install`, then `npm run dev`. Use Node 24 or newer; with a newer one
   npm prints an `EBADENGINE` warning that you can ignore.

## Verify

`npm run verify` — typecheck, tests, build, secret/placeholder scan.
Auth and row-level security behaviour must be verified against a real
Supabase project with two users; the build gate does not claim them.

## CMS (built in, local-first)

`/artikel` and `/artikel/[slug]` read published articles from the
`articles` table; row-level security hides drafts from everyone except
admins. Writing happens at `/dashboard/artikel` behind an explicit
admin role in `article_editors`. No external CMS account, works fully on
a local Supabase.

Environment variables are declared in `src/env.ts` and read through
`$app/env/public`; SvelteKit 3 does not load `.env` into `process.env`.
Supabase values are validated at startup, including rejecting a secret
key in the public variable.

Email confirmation links land on `/auth/callback`, which exchanges the
PKCE code for a session. Register that URL for every origin in Supabase
Auth > Redirect URLs.

Upgrading an existing database: run new numbered migrations in order;
never edit one that already ran. Not sure which files already ran? Run
all five in order, that is safe. Migration 0004 namespaces the CMS
tables (`article_editors`, `is_article_admin()`) and carries editors
over from the earlier `profiles` table. If you added columns to that
table, nothing is carried over: run the First admin SQL below again.
Migration 0005 grants the table privileges that newer Supabase projects
no longer give automatically.
Keep your own `.env`; do not overwrite it with the example values.

First admin: after registering, run this in the SQL Editor with your own
email address in it. One row with role `admin` means it worked. "Success.
No rows returned" means that email is not registered yet.

```sql
insert into public.article_editors (id, role)
select id, 'admin' from auth.users where email = lower('you@example.com')
on conflict (id) do update set role = 'admin'
returning id, role;
```
