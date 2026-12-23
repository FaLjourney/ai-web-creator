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
4. `npm install && npm run dev`

## Verify

`npm run verify` — typecheck, tests, build, secret/placeholder scan.
Auth and row-level security behaviour must be verified against a real
Supabase project with two users; the build gate does not claim them.

## CMS (Sanity, headless)

`/artikel` and `/artikel/[slug]` read published `article` documents from
Sanity through the public read client. Set `PUBLIC_SANITY_PROJECT_ID` and
`PUBLIC_SANITY_DATASET` in `.env` (see `docs/sanity-schema.md` for the
document type to add in Sanity Studio). Unconfigured, the pages show an
honest empty state. Write tokens never enter this app.

Environment variables are declared in `src/env.ts` and read through
`$app/env/public`; SvelteKit 3 does not load `.env` into `process.env`.
Supabase values are validated at startup, including rejecting a secret
key in the public variable.

Email confirmation links land on `/auth/callback`, which exchanges the
PKCE code for a session. Register that URL for every origin in Supabase
Auth > Redirect URLs.
