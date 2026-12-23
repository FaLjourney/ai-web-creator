import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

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
			if (!value || !value.startsWith('sb_publishable_'))
				throw new Error(
					'PUBLIC_SUPABASE_PUBLISHABLE_KEY harus publishable key (sb_publishable_...), bukan kunci rahasia'
				);
			return value;
		},
		description: 'Publishable key Supabase (sb_publishable_...)'
	},
	PUBLIC_SANITY_PROJECT_ID: {
		public: true,
		schema: optional,
		description: 'Project ID Sanity. Kosong: halaman artikel menampilkan petunjuk.'
	},
	PUBLIC_SANITY_DATASET: {
		public: true,
		schema: (value: string | undefined) => value || 'production',
		description: 'Dataset Sanity, bawaan production'
	}
});
