import type { Article } from '#lib/articles.ts';
import type { PageServerLoad } from './$types';

// RLS returns published rows only, for anonymous and signed-in readers.
export const load: PageServerLoad = async ({ locals }) => {
	const { data, error } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, status, published_at')
		.eq('status', 'published')
		.order('published_at', { ascending: false, nullsFirst: false })
		.limit(50);
	return { failed: Boolean(error), articles: (data ?? []) as Article[] };
};
