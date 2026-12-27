import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: (value: string | undefined) => {
			value = value?.trim();
			if (!value || !URL.canParse(value) || !/^https?:\/\//.test(value) || new URL(value).pathname !== '/')
				throw new Error('PUBLIC_SUPABASE_URL harus alamat API proyek saja, misalnya https://abcd.supabase.co');
			return value;
		},
		description: 'Alamat API Supabase, misalnya http://127.0.0.1:54321'
	},
	PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
		public: true,
		schema: (value: string | undefined) => {
			value = value?.trim();
			if (!value || value.endsWith('replace_me'))
				throw new Error('PUBLIC_SUPABASE_PUBLISHABLE_KEY belum diisi nilai sebenarnya');
			if (value.includes('sb_secret_'))
				throw new Error('Itu kunci rahasia. Variabel publik hanya boleh publishable key.');
			if (/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(value)) return value;
			// Legacy anon keys are JWTs; the service_role key is one too.
			// Only role=anon may be public.
			try {
				if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)) throw new Error();
				const b64 = value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
				const payload = JSON.parse(atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '=')));
				if (payload.role === 'anon') return value;
			} catch {
				/* fall through to the error below */
			}
			throw new Error(
				'PUBLIC_SUPABASE_PUBLISHABLE_KEY harus publishable key (sb_publishable_...) atau anon key lama, bukan kunci service_role'
			);
		},
		description: 'Publishable key Supabase (sb_publishable_...)'
	}
});
