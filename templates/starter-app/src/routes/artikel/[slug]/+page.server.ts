import { error } from '@sveltejs/kit';
import { sanityClient, type Article } from '#lib/sanity.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const client = sanityClient();
	if (!client) error(404, 'CMS belum dikonfigurasi');
	let article: Article | null;
	try {
		article = await client.fetch<Article | null>(
			`*[_type == "article" && slug.current == $slug][0] {
				title, "slug": slug.current, excerpt, body, publishedAt
			}`,
			{ slug: params.slug }
		);
	} catch {
		error(502, 'Artikel tidak bisa dimuat sekarang. Coba lagi sebentar lagi.');
	}
	if (!article) error(404, 'Artikel tidak ditemukan');
	return { article };
};
