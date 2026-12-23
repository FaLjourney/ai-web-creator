import { fail, redirect } from '@sveltejs/kit';
import { slugify, type Article } from '#lib/articles.ts';
import type { Actions, PageServerLoad } from './$types';

async function requireAdmin(locals: App.Locals) {
	const { user } = await locals.safeGetSession();
	if (!user) redirect(303, '/login');
	const { data } = await locals.supabase
		.from('profiles')
		.select('role')
		.eq('id', user.id)
		.maybeSingle();
	return { user, isAdmin: data?.role === 'admin' };
}

export const load: PageServerLoad = async ({ locals }) => {
	const { isAdmin } = await requireAdmin(locals);
	if (!isAdmin) return { isAdmin, articles: [] as Article[] };
	const { data } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, body, status, published_at')
		.order('created_at', { ascending: false });
	return { isAdmin, articles: (data ?? []) as Article[] };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const { isAdmin } = await requireAdmin(locals);
		if (!isAdmin) return fail(403, { message: 'Hanya admin yang bisa menulis artikel.' });
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const title = String(form.get('title') ?? '').trim();
		const excerpt = String(form.get('excerpt') ?? '').trim();
		const body = String(form.get('body') ?? '').trim();
		const status = form.get('status') === 'published' ? 'published' : 'draft';
		if (!title) return fail(400, { message: 'Judul wajib diisi.' });
		if ([...title].length > 200 || [...excerpt].length > 500 || [...body].length > 50000)
			return fail(400, { message: 'Judul, ringkasan, atau isi melebihi batas.' });
		const slug = slugify(title);
		if (!slug) return fail(400, { message: 'Judul harus mengandung huruf atau angka.' });
		const row = {
			slug,
			title,
			excerpt,
			body,
			status,
			published_at: status === 'published' ? new Date().toISOString() : null
		};
		const { error } = id
			? await locals.supabase.from('articles').update(row).eq('id', id)
			: await locals.supabase.from('articles').insert(row);
		if (error)
			return fail(400, {
				message:
					error.code === '23505'
						? 'Slug dari judul ini sudah dipakai artikel lain.'
						: 'Artikel tidak bisa disimpan. Coba lagi.'
			});
		return { message: status === 'published' ? 'Artikel diterbitkan.' : 'Draft disimpan.' };
	},
	remove: async ({ request, locals }) => {
		const { isAdmin } = await requireAdmin(locals);
		if (!isAdmin) return fail(403, { message: 'Hanya admin yang bisa menghapus artikel.' });
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const { error, count } = await locals.supabase
			.from('articles')
			.delete({ count: 'exact' })
			.eq('id', id);
		if (error) return fail(400, { message: 'Artikel tidak bisa dihapus. Coba lagi.' });
		if (!count) return fail(404, { message: 'Artikel tidak ditemukan.' });
		return { message: 'Artikel dihapus.' };
	}
};
