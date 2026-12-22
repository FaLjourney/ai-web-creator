# Material first

The single strongest lesson from the failed v0.x plugin: without subject
material, every design iteration just rotates generic costumes (cream
paper, photo-lab theme, generic UI, slide deck). Material breaks the
rotation because palette, light, and composition can be taken from
something real instead of invented from a style name.

## Order of preference

1. **Real subject material** — the client's photos, product, work, place,
   data, recordings. Ask once; use what exists before generating anything.
2. **Generated editorial material** — for visual subjects (services,
   places, physical products, food, archives, nature, activities) with no
   real photos. Generate a hero image and at most one supporting image.
   Write the detailed prompt yourself from the user's short intent:
   subject, light, lens/framing, palette, what must not appear. Look at
   the result before designing; regenerate if it reads as stock.
3. **The tool itself** — for digital products, the material is the working
   UI, its real output, and its real data. Show the tool working, not a
   metaphor for it.

## Honesty rules for generated material

- Label it in-page, small and plain, as atmosphere illustration.
- It never poses as the client's work, the product being sold, an archive,
  a before/after, or a testimonial.
- Do not generate material for subjects it would misrepresent: medical
  evidence, real named people, proof of results.
- If image generation is unavailable, say the material does not exist yet.
  Do not substitute a theme, pattern, or costume and call it material.

## What to extract from the material

Before designing, write down: dominant colors, light direction and
temperature, texture/grain, composition geometry (diagonals, horizons,
repetition), and the one detail a visitor should remember. The direction
note in `docs/brief.md` must cite these. A palette that cannot be traced
to the material or the brief is rejected.

## Gate

Show the material to the user (or, in autonomous-preview mode, present it
in the run log and continue). Design starts after this, never before.
