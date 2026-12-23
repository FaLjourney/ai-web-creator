import { error } from '@sveltejs/kit';
import type { Article } from '#lib/articles.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const { data } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, body, status, published_at')
		.eq('slug', params.slug)
		.eq('status', 'published')
		.maybeSingle();
	if (!data) error(404, 'Artikel tidak ditemukan');
	return { article: data as Article };
};
