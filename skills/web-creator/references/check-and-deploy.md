# Check and deploy

## Mechanical checks (must pass before any visual claim)

Run the project's own gate first (for the starter: typecheck, lint, tests,
build). Then the plugin checker when available. Failures that block
delivery:

- placeholder text, lorem ipsum, `[NEEDS FACT]` left in a production build
- dead links (`#`, empty href, routes that 404)
- missing title/meta description/Open Graph image, or OG image carrying
  stale branding
- horizontal overflow at 360/390/768 px
- body-text contrast below 4.5:1, invisible keyboard focus
- console errors on load

## Visual check (Pengecekan menyeluruh)

In a real browser, at 360, 390, 768, and 1280 px widths:

1. Scroll the entire page at each width; do not judge from the hero alone.
2. Look for clipped, squeezed, overlapping, or noisy layout; text touching
   edges; controls covering content; sections reading as slide deck.
3. Exercise every interactive element once (menus, panels, forms, toggles)
   and confirm the layout does not jump.
4. Screenshot each width. Actually look at the screenshots and critique
   them against the direction note before reporting.

Fix, redeploy the preview, and re-check the deployed URL. Localhost-green
is not evidence about the live site. A narrow desktop frame is not a
physical phone: real finger gestures still need the user's verdict, and
the report must say so when relevant.

## Deploy

- Preview: deploy freely (Vercel default for the starter). State the
  deployment target explicitly — a first deploy to a new project can land
  as that project's production target by default, which is fine for a
  trial project but must be named in the report, never silent. Verify the
  live URL serves the checked build (title, hero, one changed detail).
- Production / custom domain / paid resources: only after the user's
  explicit approval in this conversation. Approval of the preview design
  is not approval to go production unless they say so.
- Never claim a deploy succeeded from a CLI exit code alone; fetch the URL.

## Report format

Preview URL · screenshots (4 widths) · direction note · facts still
missing · what was checked · what was not checked · next decision needed
from the user, as one question.
