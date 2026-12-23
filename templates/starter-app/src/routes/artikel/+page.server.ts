import { sanityClient, type Article } from '#lib/sanity.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const client = sanityClient();
	if (!client) return { configured: false, failed: false, articles: [] as Article[] };
	try {
		const articles = await client.fetch<Article[]>(
			`*[_type == "article" && defined(slug.current)] | order(publishedAt desc) {
				title, "slug": slug.current, excerpt, publishedAt
			}`
		);
		return { configured: true, failed: false, articles };
	} catch {
		return { configured: true, failed: true, articles: [] as Article[] };
	}
};
