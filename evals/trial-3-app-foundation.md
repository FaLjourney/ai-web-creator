# Trial 3 — App foundation: Supabase auth, dashboard, RLS (2026-12-23)

- Brief: expand beyond v1 to checkout, auth, complex dashboard, CMS,
  database. Foundation chosen by Naufal: Supabase (over Postgres+Better
  Auth and Firebase). Staged: database/auth/dashboard, then CMS, then
  checkout in test mode.
- Built: `templates/starter-app/` SvelteKit server starter with login and
  registration, protected dashboard, per-user notes, RLS migration,
  secret scanner in `npm run verify`; `references/backend-supabase.md`
  with security gates. Pushed as `7093e47`.
- Trial app zip sent preconfigured for Naufal's local Supabase
  (127.0.0.1:54321, publishable key only). Build verified here; runtime
  proof happened on his machine because a local Supabase is unreachable
  from the agent and from public previews.
- Naufal verdict: "Sudah jalan, isolasi dua pengguna terbukti" — real
  login works and two-user row-level isolation is proven.
- Not proven: deployed app against a cloud Supabase project, email
  confirmation flow, password reset.
- Next stage: CMS on this foundation.
