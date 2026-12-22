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
