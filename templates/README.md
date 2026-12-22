# Templates

`starter/`: a neutral SvelteKit static starter (TypeScript, adapter-static,
Vercel headers, `npm run verify` = typecheck + tests + build + post-build
site check). No baked-in design, palette, or type costume; tokens in
`src/app.css` are slots to fill from the subject material.

Scaffold with `node scripts/scaffold.mjs <dir> "<Name>" "<description>" [url]`
from the plugin root. Proven 2026-12-23: a scaffolded copy installs,
passes `verify`, and its checker correctly fails a build containing
`[NEEDS FACT]`. Deploy proven in trials 1-2 (see evals/).

`starter-app/`: a neutral SvelteKit server starter with Supabase auth and
database (login, protected dashboard, per-user notes with row-level
security, SQL migration, secret scan in `npm run verify`). Copy it and
replace the `__SITE_*__` placeholders, fill `.env` from `.env.example`
with public values only, run the migration. See
`skills/web-creator/references/backend-supabase.md` for the gates.
