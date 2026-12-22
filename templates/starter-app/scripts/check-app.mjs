#!/usr/bin/env node
// App gate: no secrets in source, env example present, placeholders gone.
// Runtime behaviour (auth, RLS) needs a real Supabase project and is
// verified separately — this script never claims it.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const errors = [];
if (!existsSync(join(root, '.env.example'))) errors.push('.env.example missing');

const secretPatterns = [
	/sb_secret_[A-Za-z0-9_-]+/,
	/service_role/i,
	/postgres(ql)?:\/\/[^\s"']+:[^\s"']+@/
];
(function walk(dir) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		if (['node_modules', '.svelte-kit', 'build', '.vercel'].includes(e.name)) continue;
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else if (/\.(ts|svelte|js|mjs|json|md|sql|example)$/.test(e.name) && e.name !== 'check-app.mjs') {
			const text = readFileSync(p, 'utf8');
			for (const re of secretPatterns) {
				// The warning comments naming the secret are fine; a value is not.
				if (re.test(text) && !/never|jangan/i.test(text.split('\n').find((l) => re.test(l)) ?? ''))
					errors.push(`${p.slice(root.length + 1)}: possible secret (${re})`);
			}
			if (/__SITE_[A-Z]+__/.test(text) && !p.includes('scripts'))
				errors.push(`${p.slice(root.length + 1)}: unreplaced __SITE_*__ placeholder`);
		}
	}
})(root);

if (errors.length) {
	console.error('check-app: FAIL');
	for (const e of errors) console.error(' -', e);
	process.exit(1);
}
console.log('check-app: OK');
