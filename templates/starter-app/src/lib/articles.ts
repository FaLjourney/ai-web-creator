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
		.normalize('NFKD')
		.toLowerCase()
		.replace(/ß/g, 'ss')
		.replace(/ł/g, 'l')
		.replace(/đ/g, 'd')
		.replace(/ø/g, 'o')
		.replace(/æ/g, 'ae')
		.replace(/œ/g, 'oe')
		.replace(/þ/g, 'th')
		.replace(/ı/g, 'i')
		.replace(/ð/g, 'd')
		.replace(/ħ/g, 'h')
		.replace(/ŧ/g, 't')
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.slice(0, 80)
		.replace(/^-+|-+$/g, '');
	if (slug) return slug;
	// Non-Latin titles get a random address; a weak hash collides.
	return `artikel-${crypto.randomUUID().slice(0, 8)}`;
}
