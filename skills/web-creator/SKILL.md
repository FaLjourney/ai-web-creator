---
name: web-creator
description: Build a complete website from a short brief to a deployed preview, then to production only with the user's approval. Use whenever the user asks to make, build, create, or design a website, landing page, company/product/portfolio site, or web tool page — in English or Indonesian ("buatkan website", "buat landing page", "bikin situs") — even if they give only one sentence of intent. Covers brief, subject material, design direction, copy, build on the bundled starter, full visual check at phone/tablet/desktop widths, and deploy. For accounts, databases, dashboards, CMS, or checkout, follow the Supabase backend reference and its security gates instead of improvising.
---

# Web Creator

One skill, one owner, one flow: brief → material → direction → build →
visual check → preview → user verdict → production on approval.

You own the whole result. There is no other skill to hand off to, and no
catalog decides the design for you. Form comes from the subject's own
material. If you cannot point at the material a design decision came from,
the decision is a costume — redo it.

## Gates (non-negotiable)

1. **Material before design.** No layout, palette, or type choice before the
   subject material exists and has been shown to the user.
2. **Seen before claimed.** No "done", "looks good", or "responsive" claim
   without screenshots you actually looked at, at phone, tablet, and
   desktop widths.
3. **Preview before production.** Deploy a preview freely. Production,
   custom domains, and anything that spends money or speaks for the user
   need their explicit approval in this conversation.
4. **Facts only.** Copy states what the brief or a cited source supports.
   Missing facts are marked `[NEEDS FACT: …]` and reported, never invented:
   no fake testimonials, numbers, logos, prices, or contact details.
5. **Evidence in the report.** Finish with screenshots, the preview URL,
   what was checked, and what was not checked. No numeric quality scores.
6. **Agent budget.** Default team is two: you, the owner-builder, plus one
   fresh subagent that only audits (see `references/slop-audit.md`).
   Specialist subagents (anatomy figure, shader moment, 3D asset) are
   added only when the direction calls for that moment, one at a time.
   Parallel work opens in two waves. After material, direction, and
   tokens are frozen, subagents may run in parallel on preparation that
   does not depend on the render: copy drafts, asset preparation,
   content structure, tests, secondary-page scaffolds — while you build
   the first screen and shared components. After that first screen is
   screenshot-approved, parallel building opens on disjoint surfaces
   (separate pages or sections, separate files) with you as the single
   integrator who reviews each result's screenshots. Building every
   section in parallel before the first screen renders risks multiplying
   a direction that fails on screen into rework everywhere.
   Before that freeze, parallel builders multiply design decisions,
   collide in shared files, and cost more in coordination and rework
   than they save. Parallel agents always fit independent audits of
   separate surfaces; findings return to you to merge.

## 1. Brief

Extract what the user already gave; do not re-ask it. Ask at most three
questions, only ones whose answers change what gets built (who it is for,
what a visitor should do, what real material/facts exist). Decide the rest
yourself and record each assumption in one line in `docs/brief.md` in the
project. A one-sentence brief is enough to start, if it names the subject.

Know the inference boundary. Facts only the user holds — offer, prices,
audience, differentiator, contacts — are asked or marked missing, never
inferred. Craft choices — the specific scene, light, palette, type — are
yours to propose from the subject; the user does not need to specify
them, because the material gate shows your proposal before anything is
built on it and their correction there is cheap. Specificity is your
job; approval is theirs. If the brief does not even name the subject or
the visitor action, ask — inference cannot start from nothing.

Record in `docs/brief.md`: subject, audience, primary visitor action,
facts supplied, facts missing, assumptions made, scope (pages/sections),
and explicit non-goals.

## 2. Material

Read `references/material.md` now and follow it. Short version:

- Real photos/assets of the subject first.
- Visual subject with no real photos: generate editorial photo material
  (hero + one supporting image), look at the results, design around them,
  and label them in-page as atmosphere illustration. Generated images never
  pose as the client's work, product, archive, or testimonial.
- Digital tool/product: its own material is the product itself — real UI,
  real output, real data. No stock-photo costume around it.
- Show the material to the user before designing. This is human gate 1;
  in autonomous-preview mode, show it and continue unless they object.

## 3. Direction

Read `references/design.md`. Derive palette, light, and composition from
the material. Write a five-line direction note in `docs/brief.md`: the one
composition idea, palette source, type pairing and why, the single
memorable moment, and what you deliberately rejected as generic costume.

One memorable moment per page, maximum. Effects (including shaders, see
`references/shader-effects.md`) serve that moment or do not ship.

## 4. Build

Scaffold from the bundled starter (`templates/starter/` in this plugin)
with `scripts/scaffold.mjs` when available. A skills-only install carries
this skill and its references but not the starter: in that case clone
https://github.com/FaLjourney/ai-web-creator to get `templates/starter/`
and `scripts/scaffold.mjs`, or copy the starter and rename by hand. The
starter is deliberately neutral: structure, build, deploy, and checks are
proven; it carries no design. Do not import a theme.

- Build the first screen completely, screenshot it, critique the render
  against the direction note, fix, then build the rest. Never build the
  whole site blind and check at the end. If the render reads as generic
  AI slop, run `references/slop-audit.md`: diagnose the failing layer
  (material, composition, surface, copy, interaction) and repair that
  layer — never polish a costume into a more convincing costume.
- Copy: plain, specific, in the user's language. Run a humanizer pass if
  one is available; otherwise reread for AI tells (not-X-but-Y contrasts,
  forced triads, inflated claims) and cut them.
- Every CTA points at a real destination from the brief or is marked
  `[NEEDS FACT]`. Dead `#` links are a build failure.
- Accessibility floor: semantic landmarks, visible focus, contrast ≥ 4.5:1
  for body text, `prefers-reduced-motion` respected, alt text that says
  what the image shows.

## 5. Visual check

Read `references/check-and-deploy.md`. Run the project checker, then look
at the real rendered site in a browser at 360, 390, 768, and 1280 px:
scroll the whole page at each width and report clipped, squeezed,
overlapping, or noisy layout. Run the slop audit
(`references/slop-audit.md`) on those screenshots before claiming done.
Fix and re-check the deployed preview, not only localhost. A desktop
browser in a narrow frame is not a physical phone; say so when gestures
matter.

## 6. Deploy and verdict

Deploy the preview (Vercel by default for the starter), verify the live
URL renders the checked version, and present: preview URL, screenshots at
the four widths, direction note, missing facts, unchecked items. Wait for
the user's verdict. Production deploy only after they approve.

## Scope limits

In (v1, proven): marketing/company/product/portfolio/tool pages, one
language or ID/EN, static or lightly interactive, forms that hand off to
email/WhatsApp links the user supplied.
In (app stages, read `references/backend-supabase.md` first): database,
accounts/auth, and dashboard on the Supabase starter-app; CMS and
checkout follow as separate proven stages, payments in test mode until
the user explicitly approves live charges. Never improvise a backend
outside that reference's gates: RLS on every table, secrets never in
repo or chat, two-user proof before claiming isolation.
