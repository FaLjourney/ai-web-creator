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


// Contrast gate: text tokens on background tokens must reach 4.5:1.
{
	const cssFile = join(process.cwd(), 'src/app.css');
	if (existsSync(cssFile)) {
		const css = readFileSync(cssFile, 'utf8');
		const token = (name) => css.match(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})'))?.[1];
		const lum = (hex) => {
			const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
				.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
			return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
		};
		for (const [fg, bg] of [['text', 'bg'], ['muted', 'bg'], ['text', 'surface']]) {
			const a = token(fg), b = token(bg);
			if (a && b) {
				const ratio = (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
				if (ratio < 4.5) errors.push(`contrast --${fg} on --${bg} is ${ratio.toFixed(2)}:1, below 4.5:1`);
			}
		}
		for (const w of css.match(/(?:^|[;{])\s*(?:min-)?width:\s*\d{3,}px/g) ?? [])
			if (parseInt(w.match(/\d+/)[0]) > 480) warnings.push(`fixed width over 480px can overflow phones: ${w.trim()}`);
	}
}

for (const w of warnings) console.warn('check-site: warn —', w);
if (errors.length) {
	console.error('check-site: FAIL');
	for (const e of errors) console.error(' -', e);
	process.exit(1);
}
console.log(`check-site: OK (${htmlFiles.length} html files)`);


