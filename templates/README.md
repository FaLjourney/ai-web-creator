# Templates

`starter/`: a neutral SvelteKit static starter (TypeScript, adapter-static,
Vercel headers, `npm run verify` = typecheck + tests + build + post-build
site check). No baked-in design, palette, or type costume; tokens in
`src/app.css` are slots to fill from the subject material.

Scaffold with `node scripts/scaffold.mjs <dir> "<Name>" "<description>" [url]`
from the plugin root. Proven 2026-12-23: a scaffolded copy installs,
passes `verify`, and its checker correctly fails a build containing
`[NEEDS FACT]`. Deploy of a scaffolded copy is not yet proven.
