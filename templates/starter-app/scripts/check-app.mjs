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
	/sb_secret_[A-Za-z0-9_-]+/,
	/service_role\s*[:=]\s*['"]?[A-Za-z0-9._-]{20,}/i,
	/postgres(ql)?:\/\/[^\s"']+:[^\s"']+@/,
/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/
];
(function walk(dir) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		if (['node_modules', '.svelte-kit', 'build', '.vercel', '.git'].includes(e.name)) continue;
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else if (
			(/\.(ts|svelte|js|mjs|json|md|sql|example|yml|yaml|toml)$/.test(e.name) || /^\.env(\..+)?$/.test(e.name) || e.name === '.npmrc') &&
			e.name !== 'check-app.mjs'
		) {
			const lines = readFileSync(p, 'utf8').split('\n');
			for (const [i, line] of lines.entries()) {
				for (const re of secretPatterns) {
					// A warning comment naming the secret is fine; a value is not.
					// A legacy anon JWT is public by design; service_role is not.
					const jwt = line.match(/eyJ[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)\./);
					let anonJwt = false;
					if (jwt) {
						try {
							anonJwt =
								JSON.parse(Buffer.from(jwt[1], 'base64url').toString('utf8')).role === 'anon';
						} catch {}
					}
					if (
						re.test(line) &&
						!anonJwt &&
						!(/^\s*(#|\/\/|<!--)/.test(line) && /never|jangan/i.test(line))
					)
						errors.push(`${p.slice(root.length + 1)}:${i + 1}: possible secret (${re})`);
				}
				if (/__SITE_[A-Z]+__/.test(line) && !p.includes('scripts'))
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

for (const w of warnings) console.warn('check-app: warning -', w);
if (errors.length) {
	console.error('check-app: FAIL');
	for (const e of errors) console.error(' -', e);
	process.exit(1);
}
console.log('check-app: OK');
