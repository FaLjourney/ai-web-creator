# __SITE_NAME__ (app starter)

SvelteKit server app with Supabase auth and database. Neutral structure,
no baked-in design: derive form from the subject material per the
web-creator skill.

## Run locally

1. Start Supabase locally (`supabase start`) or create a cloud project.
2. Run `supabase/migrations/0001_notes.sql` in the SQL Editor, or
   `supabase db push` for a local project.
3. Copy `.env.example` to `.env` and fill the public URL and
   publishable key. Never put the secret/service-role key in the repo.
4. `npm install && npm run dev`

## Verify

`npm run verify` — typecheck, tests, build, secret/placeholder scan.
Auth and row-level security behaviour must be verified against a real
Supabase project with two users; the build gate does not claim them.
