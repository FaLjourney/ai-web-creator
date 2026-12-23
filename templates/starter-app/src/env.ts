import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: (value: string | undefined) => {
			if (!value || !/^https?:\/\//.test(value))
				throw new Error('PUBLIC_SUPABASE_URL harus URL http(s) yang tidak kosong');
			return value;
		},
		description: 'Alamat API Supabase, misalnya http://127.0.0.1:54321'
	},
	PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
		public: true,
		schema: (value: string | undefined) => {
			if (!value || value.endsWith('replace_me'))
				throw new Error('PUBLIC_SUPABASE_PUBLISHABLE_KEY belum diisi nilai sebenarnya');
			if (value.startsWith('sb_secret_'))
				throw new Error('Itu kunci rahasia. Variabel publik hanya boleh publishable key.');
			if (!value.startsWith('sb_publishable_') && !value.startsWith('eyJ'))
				throw new Error(
					'PUBLIC_SUPABASE_PUBLISHABLE_KEY harus publishable key (sb_publishable_...) atau anon key lama'
				);
			return value;
		},
		description: 'Publishable key Supabase (sb_publishable_...)'
	}
});
