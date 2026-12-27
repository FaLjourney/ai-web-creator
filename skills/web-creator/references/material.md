# Material first

The single strongest lesson from the failed v0.x plugin: without subject
material, every design iteration just rotates generic costumes (cream
paper, photo-lab theme, generic UI, slide deck). Material breaks the
rotation because palette, light, and composition can be taken from
something real instead of invented from a style name.

## Deciding what the material is

1. **Classify the subject.** Visual (service, place, physical product,
   food, archive, nature, activity), tool/data (generator, calculator,
   dashboard, documentation), or person/brand with existing assets.
2. **Inventory what exists.** Brief, supplied files, real photos, logo,
   brand tokens, real data, working product. Ask once for real material;
   never generate over material that exists.
3. **Apply the honesty test.** Would an image claim something untrue —
   this is our work, our product, our customer, our result? If yes, it
   cannot be generated material; use real material, the tool itself, or
   plainly labelled atmosphere that claims nothing.
4. **Pick the specific scene, not the category.** Material is the most
   subject-specific moment available: hands checking negatives on a
   lightbox, not "photography"; the repair bench under its lamp, not
   "a watch shop". If the scene would fit a competitor unchanged, it is
   stock, not material — go one level more specific.
5. **Dose it.** One hero, at most one supporting piece. Material leads;
   decoration does not multiply to fill sections.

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

## When no image generator is available

Do not stall and do not substitute a costume. In order: (1) ask the user
for real photos or permission to use licensed stock of the specific
subject; (2) if neither exists, build from the subject's own artefacts
that can be made without photography — its documents, maps, diagrams,
typography, measurements, or a working tool surface; (3) state plainly
in the report that photographic material is missing and the design is
artefact-led, so the user can supply photos later without a redesign.
Never generate a fake photo substitute with gradients or stock of a
different subject.
