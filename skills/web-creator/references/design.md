# Design direction

## Derive, don't decorate

- Palette from the material's colors, adjusted only for contrast.
- Type pairing chosen for the subject's temperature (warm/cold, formal/
  playful, dense/quiet), with a reason you can say in one sentence.
- Layout from the subject's own artefacts and structure: a timetable looks
  like a timetable because the subject is time, not because a catalog said
  "editorial grid".
- One memorable moment per page. Everything else stays quiet so the moment
  reads. Noise is a defect, especially on phones and in footers.

## Choosing colors

1. Sample the material: dominant surface, light color, shadow color, and
   one accent that actually appears in it (brass, leaf, signal red).
2. Assign roles, not swatches: background, surface, text, muted text,
   accent, border. Derive each from a sampled color, adjusting lightness
   only until contrast passes (body text 4.5:1, large text 3:1).
3. Keep the count small: one neutral family tinted by the material's
   temperature, one accent, at most one supporting hue. Every extra hue
   must trace to the material or be deleted.
4. Decide light/dark from the material's light, not from fashion. If both
   modes ship, derive both from the same samples and check both.
5. Write the tokens only now, named by role. Verify on the first-screen
   screenshot at phone width; adjust values, never the character.

Existing brand colors are material: use them as sampled, derive the rest
around them.

Color-wheel harmonies (monochromatic, analogous, complementary, split
complementary, triadic, square, hexadic) are a check, not the source.
The material decides the hues; harmony names the relationship between
them and warns about dose. Monochromatic and analogous relationships are
calm and safe for surfaces. Complementary is for one accent against its
field, in small amounts. Split complementary softens that contrast.
Triadic is playful and only when the subject is. Square and hexadic put
four to six hues in play and read as noise on most subjects; they belong
to subjects whose material already contains many colors (a palette tool,
a festival), never as a way to invent variety. If sampled colors clash,
adjust lightness and saturation first; rotating hues to satisfy a harmony
diagram breaks the trace to the material.

## Choosing fonts

Categories carry meaning before any specific family does. Pick the
category from the subject, then the family inside it:

- Serif (transitional/old-style): editorial, literary, heritage, unhurried.
  Modern/Didone serif: fashion, luxury, sharp contrast.
- Slab serif: mechanical, engraved, printed labels, sturdy craft.
- Sans, humanist: warm, public, readable. Geometric: constructed,
  technological, playful. Grotesque/neo-grotesque: neutral, corporate,
  instrument-like.
- Mono: code, measurements, technical labels, instruments — a role, not a
  decoration for every eyebrow.
- Display/condensed/poster: one loud moment only, never body text.
- Script/handwriting: personal, signed, intimate; illegible at length and
  the fastest route to costume when the subject is not actually personal.

1. Read the subject's temperature and artefacts first: signage, labels,
   instruments, era, density. State the pairing reason in one sentence
   ("mechanical, engraved, quiet" / "warm editorial, unhurried").
2. Assign roles: display, body, and mono only when numbers, code, or
   technical labels genuinely need it. Two families is the default cap.
3. Candidates must pass hard filters before taste: licence allows the
   use, self-hostable, glyphs cover the site's language, legible at
   16px on a phone, weights needed actually exist.
4. Pair by contrast of role, not similarity: display carries character,
   body carries reading. Reject default pairings (Archivo/Inter + mono,
   generic serif + sans) unless the subject itself justifies them.
5. Set the scale from content density, then verify on screenshot:
   headline breaks, table numbers, button labels, longest word in the
   language. A font that only looks good in the hero fails.

## Rejection list (costumes, not styles)

These combinations signal a generic template regardless of subject. Two or
more together means presumed costume; start over from the material:

- cream paper + serif display + mono labels
- thick black borders + hard offset shadows + square plates
- condensed uppercase poster type as the whole identity
- Archivo/Inter + mono as a default pairing
- capsule/pill labels on every section, card, and selector
- identical three-column feature cards with icon, title, two lines
- gradient-mesh or noise-shader hero with no relation to the subject

A style catalog, if one is available, is a rejection library only: use it
to recognize and refuse costumes, never to pick the design. At most one
structural borrowing from any reference, and never its content, brand, or
surface elements. References give composition, not ingredients.

## Swap-subject test

Before building past the first screen, ask: if the subject changed to a
bakery / a law firm / a game studio, would this design still "work" with
only the words swapped? If yes, it is a costume. The design must break
when the subject changes, because it was built from this subject's
material.

## Layout stability

- Interactive controls must not resize the stage they preview.
- Panel/section heights do not jump when options inside them change.
- Phone layout is designed at phone width, not squeezed from desktop;
  check up to 767 px, not only 360/390 — many phones report CSS widths
  above 560 px.
- Footer: quiet, few lines, real facts only. It is not a second hero.
