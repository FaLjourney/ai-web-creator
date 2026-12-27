import { error as httpError } from '@sveltejs/kit';
import type { Article } from '#lib/articles.ts';
import type { PageServerLoad } from './$types';

// RLS returns published rows only, for anonymous and signed-in readers.
export const load: PageServerLoad = async ({ locals, url }) => {
	const page = Math.min(10000, Math.max(1, Math.floor(Number(url.searchParams.get('page'))) || 1));
	const { data, error } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, status, published_at')
		.eq('status', 'published')
		.order('published_at', { ascending: false, nullsFirst: false })
		.order('id')
		.range((page - 1) * 50, page * 50);
	if (error) httpError(503, 'Artikel tidak bisa dimuat sekarang. Coba lagi sebentar lagi.');
	const rows = (data ?? []) as Article[];
	return {
		failed: false,
		page,
		hasNext: rows.length > 50,
		articles: rows.slice(0, 50),
		title: page > 1 ? `Artikel, halaman ${page}` : 'Artikel'
	};
};
