# ai-web-creator

A small agent plugin with one job: an AI using it can build a website from
a short brief to a deployed preview, and to production only with the
user's approval.

It is a from-zero rewrite of an earlier 20-skill plugin that failed in
practice. The lessons are kept; the architecture is not. See
[`docs/LESSONS.md`](docs/LESSONS.md).

## Shape

- **One skill** (`skills/web-creator/SKILL.md`) owns the whole flow:
  brief → material → direction → build → visual check → preview → verdict.
  Detail lives in `references/`, loaded only when its stage arrives, so
  there is no skill-selection gamble between overlapping stages.
- **Hard gates, not just instructions**: material before design, seen
  before claimed, preview before production, facts only, evidence in the
  report. `scripts/check-plugin.mjs` validates the plugin itself; project
  checks ship with the starter.
- **A neutral starter** (`templates/starter/`): SvelteKit static with
  typecheck/tests/build/post-build checks and Vercel headers, zero
  baked-in design. Scaffold via `scripts/scaffold.mjs`. Form comes from
  each subject's material, never from a theme or style catalog.
- **Conditional companions, not core**: e.g. WebGPU shader effects via the
  MIT-licensed [`shaders`](https://github.com/shader-effects-inc/shaders)
  package, loaded only when a direction calls for one memorable moment,
  with a designed static fallback. See
  `skills/web-creator/references/shader-effects.md`.

## Status

v0.1.0: skill, references, checker, scaffold, and starter built; a
scaffolded copy passes `npm run verify` locally. Not yet proven: deploy of
a scaffolded copy, and two full trial websites (one visual subject, one
tool/SaaS subject) with a human verdict — the evidence gate before any
scope is added. No capability claims beyond what those trials show.

## Install

Agent Skills format, usable from Claude Code, OpenCode, and Muse:

```bash
npx skills add FaLjourney/ai-web-creator
```

(Installation path to be verified against each harness during the trials.)
