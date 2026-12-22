# Why v0.x failed, and what this rewrite does instead

The previous plugin (20 skills, v0.29.6) was judged a failure by its owner
after real use. Evidence, not vibes:

- **20 skills for one sequential job.** Brief, architecture, visual
  direction, design system, page building, features, deploy — each a
  separate trigger decision. Overlapping descriptions mean missed or wrong
  triggers; the owner repeatedly had to say "use the skill!" for companion
  skills that never fired on their own.
- **Catalogs directed the design.** A 157-entry style pool plus reference
  libraries produced generic costumes: cream paper, photo-lab theme,
  generic UI, slide-deck sections. Validators were green while the human
  verdict was "costume" / "looks like PowerPoint".
- **Enforcement was instructions the model self-policed.** Budgets were
  free text, a missing browser was explicitly not a stop, and runs could
  finish without anyone seeing the render.
- **Proof never happened.** 20 of 21 evaluation scenarios were never run.
  Each added skill multiplied the combinations needing tests, so testing
  was always deferred behind the next skill.
- **No material gate.** Fictional subjects with no photos or brand got
  themes pasted on. The one breakthrough came from generating editorial
  photo material first and designing around it.

## Rules this rewrite keeps

1. One skill owns the flow end to end; references are chapters, not doors.
2. Material before design; form from the subject, catalogs only as a
   rejection library.
3. Gates that can fail mechanically (scripts, screenshots, live-URL
   checks), not prose the model grades itself on.
4. Two human gates only: material/direction, and before production.
5. Proof before scope: one whole trial website to a live preview and a
   human verdict, then a second with a different subject temperature,
   before v1.0 or any added capability. New skills only for genuinely
   different kinds of work with clear triggers, one at a time, each with
   its own trial.
6. No numeric quality scores, no capability claims ahead of evidence.
