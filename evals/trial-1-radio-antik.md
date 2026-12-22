# Trial 1 — Jasa restorasi radio antik (2026-12-23)

- Brief as given: "Uji 1: jasa restorasi radio antik, CTA konsultasi"
- Material: generated editorial hero (tube radio open on workbench, amber
  tubes, hands adjusting dial cord) + supporting dial close-up. Shown to
  Naufal before design; verdict: "Material oke, lanjut desain dan bangun".
- Direction: dark walnut/amber/cream sampled from material, signal-red
  needle, Zilla Slab + Public Sans + IBM Plex Mono for frequency labels,
  process read as a dial frequency scale.
- Built on the bundled starter (scaffold.mjs), `npm run verify` green.
- Screenshots: 1280/768/767/617/390/360, overflow 0, no console errors,
  display font proven loaded. Local project: ~/workspace/uji-radio-antik
  (shots/ inside it).
- Independent slop audit (fresh subagent, screenshots + brief + direction
  only): verdict "specific vintage-radio restoration site, not generic
  costume". Findings fixed before deploy: CTA promise softened (no invented
  contact channel; preparation checklist + honest note), pill buttons
  replaced with near-rectangular, mono eyebrow demoted, FM frequencies
  replaced with AM kHz, needle aligned to a step and hidden on phone,
  phone hero crop moved to show the mechanism, hero shade strengthened.
  Not fixed: hero photo pseudo-text on dial glass and tweezers touching the
  glass (material regeneration candidate), section rhythm still uniform.
- Preview deployed: https://gelombang-lama-uji.vercel.app (Vercel project
  gelombang-lama-uji, deployment dpl_2B1HrRszvfvcaE2TEFxcrG8Jbp3c, READY,
  live 200 verified). Note: deployment landed as production target of its
  own new project because no target was specified; for a trial project this
  is the preview surface, but the skill should state the target explicitly.
- Plugin changes caused by this trial: starter check-site now resolves the
  actual og:image filename instead of hardcoding og.png (trial used og.jpg
  for size and got a false warning).
- Naufal final verdict: "Uji 1 lolos, lanjut uji 2 subjek alat" (2026-12-23).
- Not checked: physical phone gestures, real consultation channel (none
  exists; fictional trial), install path of the plugin itself.
