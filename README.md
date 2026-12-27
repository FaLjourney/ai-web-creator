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
  there is no skill-selection gamble between overlapping stages. App
  scope (accounts, data, booking, admin, CMS, checkout) additionally
  writes a lean one-page PRD before building — roles, data model,
  business rules, acceptance criteria — per `references/prd.md`;
  plain marketing/tool pages skip it.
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

v1.0.0: the evidence gate is met. Two full trial websites were built with
this plugin from one-line briefs, audited by a fresh independent agent,
deployed, and passed a human verdict on 2026-12-23:

- Trial 1, visual subject: vintage-radio restoration service with
  generated editorial material shown before design —
  https://gelombang-lama-uji.vercel.app ([record](evals/trial-1-radio-antik.md))
- Trial 2, tool subject: grain texture generator with a working preview,
  PNG download, and a proven static fallback when WebGPU is unavailable —
  https://butira-uji.vercel.app ([record](evals/trial-2-grain.md))

No capability claims beyond what those trials show.

## Install

Agent Skills format, usable from Claude Code, OpenCode, and Muse:

```bash
npx skills add FaLjourney/ai-web-creator
```

Or copy `skills/web-creator/` into your harness's skills directory; the
starter and scripts are referenced relative to the skill.

## Licence

AGPL-3.0-only, see [LICENSE](LICENSE). Websites you build with this plugin
are yours; the licence covers the plugin itself, not your output.

The plugin itself is AGPL-3.0. The starter templates under `templates/` are MIT (see `templates/LICENSE`), so sites built from them carry no copyleft obligation.
