# Trial 2 — Generator tekstur grain (2026-12-23)

- Brief as given: "Uji 2: generator tekstur grain, unduh PNG"
- Material: the tool itself. Working canvas grain preview is the material;
  one FilmGrain shader layer (shaders package v5.2.0, shaders/svelte) sits
  over the preview when WebGPU is available.
- Fallback proven: headless Chromium has no WebGPU, the shader component
  fired onunavailable, the page showed an honest "mode statis" note, and
  the canvas preview stayed complete — no transparent void. Export always
  comes from the canvas, so download matches controls with or without
  shader. Shader-active rendering on a real WebGPU browser was NOT
  verified in this trial (no such browser available here).
- Tool proof: preset click changes preview; download produced a real
  2048×1536 PNG via Playwright download event.
- Screenshots 1280/768/767/617/390/360, overflow 0, no console errors.
  Local project ~/workspace/uji-grain (shots/ inside).
- Independent slop audit: "specific grain tool, generic frame and lower
  sections". Fixed before deploy: softer default grain, intro moved above
  tool so download button is visible on first desktop screen, sticky
  download on phone, seed now editable, sliders neutral (orange only for
  download action), preset active state visible, density vs strength
  explained in labels, three-column section replaced with rows, ambiguous
  nav CTA replaced. Not fixed: no scale context for judging grain on a
  poster/photo; panel grouping still flat.
- Preview deployed: https://butira-uji.vercel.app (project butira-uji,
  deployment dpl_CJn9spd91wqrbMiuWHsfZSYtTh2S, READY, live title verified).
  Again production target of its own new trial project, stated openly.
- Plugin changes caused: font category map added to design.md after
  Naufal asked how AI picks a relevant font (category from subject first,
  family inside it).
- Naufal final verdict: "Uji 2 lolos, plugin siap v1.0" (2026-12-23). Licence chosen by him: AGPL-3.0.
- Not checked: shader-active visual on WebGPU hardware, physical phone
  gestures, plugin install path.
