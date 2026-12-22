# Slop audit: detect, diagnose, repair at the source

AI slop is output that is plausible, polished, and interchangeable: it
would fit any subject because it came from the model's defaults, not from
this subject's material. Polishing slop makes it more convincing slop.
Repair means finding which layer failed and redoing that layer.

## Signs, by layer

- **Material**: stock-looking or generic generated imagery; imagery that
  could illustrate a competitor unchanged; decoration with no subject in it.
- **Composition**: slide-deck sections (alternating standalone blocks),
  identical three-column cards, hero + features + testimonials + FAQ in
  template order, everything centered, one section per screen with no flow.
- **Surface**: costume combinations from `design.md` (cream+serif+mono,
  capsules everywhere, hard shadows, gradient-mesh hero), more than one
  memorable moment competing, visual noise on phone or in the footer.
- **Copy**: not-X-but-Y contrasts, forced triads, inflated claims
  ("revolutionary", "seamless", "elevate"), invented numbers/testimonials,
  headings that say nothing specific ("Our Services", "Why Choose Us").
- **Interaction**: motion that decorates instead of explaining, hover
  effects on everything, layout that jumps when controls change.

## Detection (mandatory, from screenshots — never from code alone)

1. **Swap-subject test**: would this design still work if the subject
   changed to a bakery / law firm / game studio with only words swapped?
   Yes = costume.
2. **Trace test**: for palette, type, composition, and imagery, name the
   material or brief fact each came from. Untraceable = default = slop.
3. **Squint test** on the phone screenshot: one clear focal point, or
   uniform noise? Noise = cut, don't add.
4. **Copy read-aloud**: every claim sourced, every heading specific.
   Run a humanizer pass if available.

## Independent audit (fresh agent)

The builder grading its own render is biased; a documented case had a
builder self-audit claim no critical issues while an independent audit
found 2 critical and 8 important ones. When the harness supports
subagents, spawn a fresh one for the audit with only: the brief, the
direction note, the material, and the screenshots (or preview URL). Do
not give it the builder's reasoning, code, or self-assessment — it judges
what a visitor sees. Its task is critique only, findings grouped by layer
(material, composition, surface, copy, interaction) with the screenshot
evidence for each; it does not edit. The builder repairs, then the same
auditor re-checks the new screenshots against its own findings. If no
subagent is available, say the audit is a self-audit in the report and
weight the human verdict accordingly. A fresh agent removes context bias,
not model bias — the human verdict remains the final gate.

## Repair loop

Diagnose first, in this order, and fix the earliest failing layer:

1. Material generic → regenerate/reshoot material with a specific prompt;
   redesign around the new material. Do not re-theme around bad material.
2. Composition is a deck → restructure flow around the subject's own
   order (process, time, anatomy, price), merge or delete sections.
   Deleting a section is a valid repair.
3. Surface costume → strip to the material's palette/type, remove
   decorative elements until one moment remains.
4. Copy inflated → cut claims to sourced facts, rewrite headings to say
   the specific thing.
5. Noise → reduce: fewer colors, sizes, borders, motions. Quiet is a
   feature.

After each repair: re-screenshot the same widths, rerun the four tests,
and compare against the previous screenshot. Maximum three repair rounds
on the same layer; if it still fails, the material or direction is wrong —
go back to the user with both versions and the diagnosis instead of
rotating costumes a fourth time. That rotation is the documented failure
mode of the previous plugin.
