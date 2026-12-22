import { error } from '@sveltejs/kit';
import { sanityClient, type Article } from '#lib/sanity.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const client = sanityClient();
	if (!client) error(404, 'CMS belum dikonfigurasi');
	const article = await client.fetch<Article | null>(
		`*[_type == "article" && slug.current == $slug][0] {
			title, "slug": slug.current, excerpt, body, publishedAt
		}`,
		{ slug: params.slug }
	);
	if (!article) error(404, 'Artikel tidak ditemukan');
	return { article };
};
