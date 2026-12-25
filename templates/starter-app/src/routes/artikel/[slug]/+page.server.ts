import { error } from '@sveltejs/kit';
import type { Article } from '#lib/articles.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const { data, error: dbError } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, body, status, published_at')
		.eq('slug', params.slug)
		.eq('status', 'published')
		.maybeSingle();
	if (dbError) error(503, 'Artikel tidak bisa dimuat sekarang. Coba lagi sebentar lagi.');
	if (!data) error(404, 'Artikel tidak ditemukan');
	return { article: data as Article };
};
