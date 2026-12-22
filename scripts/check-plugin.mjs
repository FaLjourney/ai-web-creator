#!/usr/bin/env node
// Mechanical gate for the plugin itself: structure, frontmatter, size
// budget, and reference integrity. Exits non-zero on any failure.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillDir = join(root, 'skills', 'web-creator');
const errors = [];

const pluginJson = join(root, '.claude-plugin', 'plugin.json');
if (!existsSync(pluginJson)) errors.push('missing .claude-plugin/plugin.json');
else {
  try {
    const p = JSON.parse(readFileSync(pluginJson, 'utf8'));
    for (const k of ['name', 'version', 'description'])
      if (!p[k]) errors.push(`plugin.json missing "${k}"`);
  } catch (e) {
    errors.push(`plugin.json invalid JSON: ${e.message}`);
  }
}

const skillPath = join(skillDir, 'SKILL.md');
if (!existsSync(skillPath)) errors.push('missing skills/web-creator/SKILL.md');
else {
  const skill = readFileSync(skillPath, 'utf8');
  const lines = skill.split('\n').length;
  if (lines > 300) errors.push(`SKILL.md is ${lines} lines (budget 300)`);
  if (!/^---\nname: web-creator\n/.test(skill))
    errors.push('SKILL.md frontmatter must start with name: web-creator');
  const desc = skill.match(/^description: (.+)$/m)?.[1] ?? '';
  if (desc.length < 200)
    errors.push('SKILL.md description too short to trigger reliably');
  for (const m of skill.matchAll(/references\/([\w-]+\.md)/g)) {
    if (!existsSync(join(skillDir, 'references', m[1])))
      errors.push(`SKILL.md references missing file references/${m[1]}`);
  }
}

for (const f of ['README.md', 'docs/LESSONS.md', 'evals/README.md'])
  if (!existsSync(join(root, f))) errors.push(`missing ${f}`);

if (errors.length) {
  console.error('check-plugin: FAIL');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log('check-plugin: OK');
