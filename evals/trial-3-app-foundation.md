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

## Local test report follow-up (2026-12-23)

Naufal's local report (both trial zips, local Supabase) confirmed RLS
isolation across read/update/delete/forge attempts and anonymous access,
and found the apps 500ed as shipped: SvelteKit 3 does not load `.env`
into `process.env`. Fixed in starter-app: `src/env.ts` with
`defineEnvVars`, reads via `$app/env/public`; delete now checks exact
count before claiming success; signup errors in Indonesian; `user_id`
index in migration. Verified here: `npm run verify` green, dev smoke
`/` 200, `/login` 200, `/artikel` 200 with honest unconfigured state,
`/dashboard` 303 to login. Sanity with a real project still unproven.

## v2 local report follow-up (2026-12-23)

v2 ran as shipped; isolation passed again; four v1 fixes proven. New
important find: article page crashed in browser on duplicate paragraphs
(each key). Fixed with index key. Also fixed from v2 suggestions: auth
callback exchanging PKCE code, signup error codes translated, env schema
validation (empty values and secret key in public variable rejected at
startup), secret scanner now reads .env files, checks per line, and
recognizes JWT-shaped keys, migration policy idempotent with
`(select auth.uid())` and composite index, note length limits and
generic DB errors, README covers Sanity/env/callback, localhost/og
warnings in check-app, tar override to 8.1.12. Verified here: verify
green, scanner fails on planted secret in .env. Real Sanity project
still unproven.

## v3 local report follow-up (2026-12-23)

v3 ran as shipped, isolation passed, audit clean. Important find:
length limits edited into already-run migration 0001 never reach
existing databases. Fixed properly: 0001 restored without limits, new
0002 adds index and check constraints; rule recorded in README and
migration header (never edit a run migration). Also fixed: callback
failure redirects with explanation, email_not_confirmed distinguished,
more signup error codes, form maxlength/refill/codepoint counting,
generic load error, delete message and UUID validation, Sanity fetch
error states and slug-list key, scanner comment-only exemption and
yml/toml/npmrc coverage, env placeholder rejection and legacy anon key
acceptance, Sanity project id format, README supabase init/migration
commands, per-page canonical, Node/npm/types version alignment.
Verified here: verify green. Real Sanity project still unproven.

## CMS direction change (2026-12-23)

Naufal clarified the site runs locally only, not hosted, and asked the
AI to build the CMS. Sanity (cloud account) replaced with a built-in
CMS on the same local Supabase: migration 0003 adds profiles with
admin/author roles, articles with draft/published state, RLS public
reads published only, admins manage; `/dashboard/artikel` editor behind
admin role; Sanity dependency, env vars, and docs removed. Build
verified here; local runtime proof pending his test: draft invisible
to public and non-admin, published visible, non-admin cannot write.

## v5 local report follow-up (2026-12-23)

Article RLS proven in isolated databases; editor untested on shared
local DB because migration 0003 would overwrite JastipInAja's is_admin()
and reuse its profiles. Fixed before CMS proof: tables/functions renamed
article_editors/is_article_admin with strict search_path and revoked
public execute; CRLF normalized so paragraphs render; env and scanner
decode legacy JWT role (anon allowed, service_role rejected); public
pages filter published explicitly; editing preserves slug and first
published_at; editor refill on failure; update count checked; slug
fallback for non-Latin titles and trailing-hyphen fix; expired
confirmation message plus resend action; UUID validation and delete
confirmation; article head title/description; list query without body,
limited. Verify green here; editor runtime proof still pending a
separate local Supabase project.

## v6 local report follow-up (2026-12-25)

CMS editor proven in the browser on the shared local database; article
RLS, paragraphs, slug/date preservation, delete confirmation all
verified by Naufal's local test. Important finds fixed: 0003 restored
to v5 content and 0004 added to namespace CMS objects and carry editors
over (editing a run migration was the same mistake as v3); secret
scanner anon exemption is per-token and pattern-scoped (negative test:
anon + sb_secret on one line now fails); failed edit refill returns to
its own form by id. Also: neutral resend/expired messages with rate
limit mapping, draft link removed, article head via layout data with no
canonical on errors, random slug fallback and đ/ø/æ mapping, slug
editable while draft, exact JWT shape in env, article pagination,
pre-line paragraphs. Verify green here.

## v7 local report follow-up (2026-12-25)

v6 important finds proven fixed. New important finds fixed in v8:
admin promotion SQL moved to 0004 header/README/editor text; 0004
copies known roles once only and README warns against shared projects;
migration 0005 grants table privileges explicitly (newer Supabase no
longer auto-grants); sign-out uses local scope so the session dies on
this device even when Supabase is unreachable. Also: editor refill
status/slug with in-form message and anchor, typed-slug validation,
PRG redirect after save, integer pagination with hasNext and canonical,
publishable-key shape, scanner all-text-files with extra secret
patterns and localhost allowance, 503 vs 404 distinctions, per-page
titles, error page, overflow-wrap, login email refill, aria labels,
httpOnly session cookie, slug locked once ever published. Verify green.

## v8 local report follow-up (2026-12-26)

v7 important finds proven handled. New important finds fixed in v9:
back-button leak of previous account's dashboard (no-store on
/dashboard plus bfcache reload), one-request server crash from cookie
writes after response (setAll guarded), verify failing while local
Supabase runs (scanner skips supabase/.temp and .branches). Also:
shared-project migration guard in 0003 and two-column check in 0004,
editor failure message fallback with copy box and auth-outage refill,
success message anchor, double-submit guard, slug column hidden once
ever published, unsaved-work navigation guard, pesan codes instead of
free text, delete confirmations with titles, rate-limit and outage
branches, layout session fetch removed, pagination canonical/order/nav,
scanner hardening, env trim/includes/URL parse, per-visitor login
throttle (Supabase limits by server IP), error page titles, overflow
wrap. Zip no longer carries .env. Verify green.

## v9 local report follow-up (2026-12-26)

v8 back-button fix proven; three new important finds fixed in v10
(implemented from the report; its patch file was not uploaded):
unhandledRejection guard plus library no-cache headers so one damaged
cookie cannot kill the server; bfcache reload also on /login so a
previous password never reappears; failed saves never redirect to
/login losing the writing (503 with refill, load does not redirect
after a failed POST). Also preload-code instead of preload-data,
account-change guard on note form, pesan Map, slug NFKD before
lowercase, env URL path rejection, note CRLF counting, page clamp,
admin SQL returning, supabase temp gitignore. Verify green.

## v10 report and stop rule (2026-12-28)

v9's two heaviest problems proven fixed in v10. Naufal asked for an
exact target: CMS ends at v11 (appendix of the v10 report applied
whole), no v12 unless core breaks (account isolation, editor unusable,
writing lost on normal save). Checkout maximum two versions, then the
app stage is declared finished. v11 applied from the report appendix
(19 files, layout.server removed), verify green with 4 tests.
