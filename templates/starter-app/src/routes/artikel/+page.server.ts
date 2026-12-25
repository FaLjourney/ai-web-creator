import type { Article } from '#lib/articles.ts';
import type { PageServerLoad } from './$types';

// RLS returns published rows only, for anonymous and signed-in readers.
export const load: PageServerLoad = async ({ locals, url }) => {
	const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
	const { data, error } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, status, published_at')
		.eq('status', 'published')
		.order('published_at', { ascending: false, nullsFirst: false })
		.range((page - 1) * 50, page * 50 - 1);
	return { failed: Boolean(error), page, articles: (data ?? []) as Article[] };
};
