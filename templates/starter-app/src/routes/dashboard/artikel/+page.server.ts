import { fail, redirect } from '@sveltejs/kit';
import { slugify, type Article } from '#lib/articles.ts';
import type { Actions, PageServerLoad } from './$types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireAdmin(locals: App.Locals) {
	const { user } = await locals.safeGetSession();
	if (!user) redirect(303, '/login');
	const { data, error } = await locals.supabase
		.from('article_editors')
		.select('role')
		.eq('id', user.id)
		.maybeSingle();
	return { user, isAdmin: data?.role === 'admin', roleError: Boolean(error) };
}

export const load: PageServerLoad = async ({ locals }) => {
	const { isAdmin, roleError } = await requireAdmin(locals);
	if (!isAdmin) return { isAdmin, roleError, articles: [] as Article[] };
	const { data } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, body, status, published_at')
		.order('created_at', { ascending: false });
	return { isAdmin, roleError, articles: (data ?? []) as Article[] };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const { isAdmin } = await requireAdmin(locals);
		if (!isAdmin) return fail(403, { message: 'Hanya admin yang bisa menulis artikel.', id: '', title: '', excerpt: '', body: '', status: 'draft' });
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const title = String(form.get('title') ?? '').trim();
		const excerpt = String(form.get('excerpt') ?? '').trim();
		// Browsers send textarea newlines as CRLF; store LF so paragraphs split.
		const body = String(form.get('body') ?? '')
			.replace(/\r\n?/g, '\n')
			.trim();
		const status = form.get('status') === 'published' ? 'published' : 'draft';
		const slugInput = String(form.get('slug') ?? '').trim();
		const refill = { id, title, excerpt, body, status };
		if (id && !UUID.test(id)) return fail(404, { message: 'Artikel tidak ditemukan.', ...refill });
		if (!title) return fail(400, { message: 'Judul wajib diisi.', ...refill });
		if ([...title].length > 200 || [...excerpt].length > 500 || [...body].length > 50000)
			return fail(400, { message: 'Judul, ringkasan, atau isi melebihi batas.', ...refill });

		if (id) {
			// Editing keeps the slug and first publication date: shared links
			// and ordering must not move because of a typo fix.
			const { data: existing } = await locals.supabase
				.from('articles')
				.select('slug, published_at, status')
				.eq('id', id)
				.maybeSingle();
			if (!existing) return fail(404, { message: 'Artikel tidak ditemukan.', ...refill });
			const { error, count } = await locals.supabase
				.from('articles')
				.update(
					{
						slug: existing.status === 'draft' && slugInput ? slugify(slugInput) : existing.slug,
						title,
						excerpt,
						body,
						status,
						published_at:
							status === 'published'
								? (existing.published_at ?? new Date().toISOString())
								: existing.published_at
					},
					{ count: 'exact' }
				)
				.eq('id', id);
			if (error)
				return fail(400, {
					message:
						error.code === '23505'
							? 'Slug itu sudah dipakai artikel lain.'
							: 'Artikel tidak bisa disimpan. Coba lagi.',
					...refill
				});
			if (!count) return fail(404, { message: 'Artikel tidak ditemukan.', ...refill });
		} else {
			const { error } = await locals.supabase.from('articles').insert({
				slug: slugInput ? slugify(slugInput) : slugify(title),
				title,
				excerpt,
				body,
				status,
				published_at: status === 'published' ? new Date().toISOString() : null
			});
			if (error)
				return fail(400, {
					message:
						error.code === '23505'
							? 'Slug dari judul ini sudah dipakai artikel lain. Ubah judulnya sedikit.'
							: 'Artikel tidak bisa disimpan. Coba lagi.',
					...refill
				});
		}
		return { message: status === 'published' ? 'Artikel diterbitkan.' : 'Draft disimpan.', id: '', title: '', excerpt: '', body: '', status: 'draft' };
	},
	remove: async ({ request, locals }) => {
		const { isAdmin } = await requireAdmin(locals);
		if (!isAdmin) return fail(403, { message: 'Hanya admin yang bisa menghapus artikel.', id: '', title: '', excerpt: '', body: '', status: 'draft' });
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		if (!UUID.test(id)) return fail(404, { message: 'Artikel tidak ditemukan.', id: '', title: '', excerpt: '', body: '', status: 'draft' });
		const { error, count } = await locals.supabase
			.from('articles')
			.delete({ count: 'exact' })
			.eq('id', id);
		if (error) return fail(400, { message: 'Artikel tidak bisa dihapus. Coba lagi.', id: '', title: '', excerpt: '', body: '', status: 'draft' });
		if (!count) return fail(404, { message: 'Artikel tidak ditemukan.', id: '', title: '', excerpt: '', body: '', status: 'draft' });
		return { message: 'Artikel dihapus.', id: '', title: '', excerpt: '', body: '', status: 'draft' };
	}
};
