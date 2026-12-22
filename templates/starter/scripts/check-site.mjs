#!/usr/bin/env node
// Post-build gate: scans build/ HTML for placeholders, dead links, and
// missing meta. Visual checks (overflow, contrast, screenshots) are a
// separate browser step — this script never claims them.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const build = join(process.cwd(), 'build');
if (!existsSync(build)) {
	console.error('check-site: FAIL — build/ missing, run npm run build first');
	process.exit(1);
}

const htmlFiles = [];
(function walk(dir) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else if (e.name.endsWith('.html')) htmlFiles.push(p);
	}
})(build);

const errors = [];
const warnings = [];
for (const file of htmlFiles) {
	const html = readFileSync(file, 'utf8');
	const rel = file.slice(build.length + 1);
	if (/__SITE_[A-Z]+__/.test(html)) errors.push(`${rel}: unreplaced __SITE_*__ placeholder`);
	if (/\[NEEDS FACT/.test(html)) errors.push(`${rel}: [NEEDS FACT] left in build`);
	if (/lorem ipsum/i.test(html)) errors.push(`${rel}: lorem ipsum`);
	if (/href=("#"|''|"")/.test(html)) errors.push(`${rel}: dead link href`);
	if (rel === 'index.html') {
		if (!/<title>[^<]+<\/title>/.test(html)) errors.push('index.html: missing <title>');
		if (!/name="description" content="[^"]+"/.test(html))
			errors.push('index.html: missing meta description');
		const og = html.match(/property="og:image" content="[^"]*\/([^"/]+)"/);
		if (!og) warnings.push('index.html: no og:image');
		else if (!existsSync(join(build, og[1])))
			warnings.push(`build/${og[1]} missing (og:image target)`);
	}
}

for (const w of warnings) console.warn('check-site: warn —', w);
if (errors.length) {
	console.error('check-site: FAIL');
	for (const e of errors) console.error(' -', e);
	process.exit(1);
}
console.log(`check-site: OK (${htmlFiles.length} html files)`);
