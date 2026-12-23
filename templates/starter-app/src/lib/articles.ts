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
	return title
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80);
}
