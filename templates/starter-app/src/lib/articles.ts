export type Article = {
	id: string;
	slug: string;
	title: string;
	excerpt: string;
	body: string;
	status: 'draft' | 'published';
	published_at: string | null;
};

export function slugify(title: string): string {
	const slug = title
		.toLowerCase()
		.replace(/ß/g, 'ss')
		.replace(/ł/g, 'l')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.slice(0, 80)
		.replace(/^-+|-+$/g, '');
	if (slug) return slug;
	// Non-Latin titles still deserve a stable address.
	let hash = 0;
	for (const ch of title) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
	return `artikel-${hash.toString(36)}`;
}
