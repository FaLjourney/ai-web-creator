#!/usr/bin/env node
// App gate: no secrets in source or env files, env example present,
// placeholders gone. Runtime behaviour (auth, RLS) needs a real Supabase
// project and is verified separately — this script never claims it.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];
if (!existsSync(join(root, '.env.example'))) errors.push('.env.example missing');

const secretPatterns = [
	/sb_secret_(?!replace_me)[A-Za-z0-9_-]+/,
	/(JWT_SECRET|DB_PASSWORD|POSTGRES_PASSWORD)\s*[:=]\s*['"]?(?!env\(|process\.|import\.|\$|<|your|replace|change)[^\s'"]{8,}/i,
	/service_role\s*[:=]\s*['"]?[A-Za-z0-9._-]{20,}/i,
	/postgres(ql)?:\/\/(?!postgres:postgres@(127\.0\.0\.1|localhost)|user:password@)[^\s"']+:[^\s"']+@/,
	/sbp_[0-9a-f]{40}/,
	/-----BEGIN [A-Z ]*PRIVATE KEY-----/,
	/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/
];
(function walk(dir) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		if (['node_modules', '.svelte-kit', 'build', '.vercel', '.git', '.temp', '.branches'].includes(e.name)) continue;
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else if (e.isFile() &&
			!/(\.png|\.jpg|\.jpeg|\.webp|\.gif|\.ico|\.woff2?|\.zip|\.lock)$/.test(e.name) &&
			e.name !== 'check-app.mjs'
		) {
			const lines = readFileSync(p, 'utf8').replaceAll('\0', '').split('\n');
			for (const [i, line] of lines.entries()) {
				for (const re of secretPatterns) {
					if (!re.test(line)) continue;
					if (re.source.startsWith('eyJ')) {
						let bad = false;
						for (const t of line.matchAll(/eyJ[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)(?=\.)/g)) {
							try {
								if (JSON.parse(Buffer.from(t[1], 'base64url').toString('utf8')).role !== 'anon') bad = true;
							} catch { bad = true; }
						}
						if (!bad) continue;
					}
					errors.push(`${p.slice(root.length + 1)}:${i + 1}: possible secret (${re})`);
				}
				if (/__SITE_[A-Z]+__/.test(line))
					errors.push(`${p.slice(root.length + 1)}:${i + 1}: unreplaced __SITE_*__ placeholder`);
			}
		}
	}
})(root);

// Production leftovers worth a warning, not a failure: the trial app
// legitimately runs on localhost.
const siteTs = join(root, 'src/lib/site.ts');
if (existsSync(siteTs) && /localhost|127\.0\.0\.1/.test(readFileSync(siteTs, 'utf8')))
	warnings.push('src/lib/site.ts url still points at localhost — set the real origin before deploy');
if (!existsSync(join(root, 'static/og.png')) && !existsSync(join(root, 'static/og.jpg')))
	warnings.push('static/og.png missing (og:image target)');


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

for (const w of warnings) console.warn('check-app: warning -', w);
if (errors.length) {
	console.error('check-app: FAIL');
	for (const e of errors) console.error(' -', e);
	process.exit(1);
}
console.log('check-app: OK');


