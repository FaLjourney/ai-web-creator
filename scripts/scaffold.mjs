#!/usr/bin/env node
// Scaffold a new site from templates/starter.
// Usage: node scripts/scaffold.mjs <target-dir> "<Site Name>" "<description>" [https://url]
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [targetArg, name, description, url = 'https://example.com'] = process.argv.slice(2);
if (!targetArg || !name || !description) {
	console.error('usage: scaffold.mjs <target-dir> "<Site Name>" "<description>" [https://url]');
	process.exit(1);
}
const target = resolve(targetArg);
if (existsSync(target) && readdirSync(target).length > 0) {
	console.error(`scaffold: FAIL — ${target} exists and is not empty`);
	process.exit(1);
}
const starter = join(dirname(fileURLToPath(import.meta.url)), '..', 'templates', 'starter');
cpSync(starter, target, { recursive: true });

const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'site';
const replacements = {
	__SITE_SLUG__: slug,
	__SITE_NAME__: name,
	__SITE_DESCRIPTION__: description,
	__SITE_URL__: url.replace(/\/$/, '')
};
(function walk(dir) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else {
			let text = readFileSync(p, 'utf8');
			for (const [k, v] of Object.entries(replacements))
				text = text.replaceAll(k, v.replaceAll('\\', '\\\\').replaceAll("'", "\\'"));
			writeFileSync(p, text);
		}
	}
})(target);

console.log(`scaffold: OK — ${name} at ${target}`);
console.log('next: cd target && npm install && npm run verify');
