import { fail, redirect } from '@sveltejs/kit';
import { slugify, type Article } from '#lib/articles.ts';
import type { Actions, PageServerLoad } from './$types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireAdmin(locals: App.Locals) {
	const { user, authError } = await locals.safeGetSession();
	if (!user) return { user: null, authError, isAdmin: false, roleError: false };
	const { data, error } = await locals.supabase
		.from('article_editors')
		.select('role')
		.eq('id', user.id)
		.maybeSingle();
	return { user, authError, isAdmin: data?.role === 'admin', roleError: Boolean(error) };
}

export const load: PageServerLoad = async ({ locals, url, request }) => {
	const { user, authError, isAdmin, roleError } = await requireAdmin(locals);
	if (!user && request.method === 'GET' && !authError) redirect(303, '/login');
	if (!isAdmin) return { title: 'Kelola artikel', isAdmin, roleError, notice: null, loadFailed: false, articles: [] as Article[] };
	const { data, error: loadError } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, body, status, published_at')
		.order('created_at', { ascending: false });
	return { title: 'Kelola artikel', isAdmin, roleError, notice: new Map([['terbit','Artikel diterbitkan.'],['draf','Draft disimpan.'],['hapus','Artikel dihapus.']]).get(url.searchParams.get('pesan') ?? '') ?? null, loadFailed: Boolean(loadError), articles: (data ?? []) as Article[] };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const form = await request.formData();
		const { user, isAdmin, authError, roleError } = await requireAdmin(locals);
		if (!user)
			return fail(503, {
				message: authError
					? 'Belum tersimpan: layanan login tidak bisa dihubungi. Tulisanmu tetap di form ini.'
					: 'Belum tersimpan: sesi berakhir. Masuk lagi, lalu simpan ulang tulisan ini.',
				id: String(form.get('id') ?? ''),
				title: String(form.get('title') ?? ''),
				excerpt: String(form.get('excerpt') ?? ''),
				body: String(form.get('body') ?? ''),
				status: form.get('status') === 'published' ? 'published' : 'draft',
				slug: String(form.get('slug') ?? '')
			});
		if (authError || !isAdmin && roleError) return fail(503, { message: 'Belum tersimpan: layanan sedang terganggu. Tulisanmu tetap di form ini, coba simpan lagi sebentar lagi.', id: String(form.get('id') ?? ''), title: String(form.get('title') ?? ''), excerpt: String(form.get('excerpt') ?? ''), body: String(form.get('body') ?? ''), status: form.get('status') === 'published' ? 'published' : 'draft', slug: String(form.get('slug') ?? '') });
		if (!isAdmin)
			return fail(403, {
				message: 'Hanya admin yang bisa menulis artikel.',
				id: String(form.get('id') ?? ''),
				title: String(form.get('title') ?? ''),
				excerpt: String(form.get('excerpt') ?? ''),
				body: String(form.get('body') ?? ''),
				status: form.get('status') === 'published' ? 'published' : 'draft',
				slug: String(form.get('slug') ?? '')
			});
		const id = String(form.get('id') ?? '');
		const title = String(form.get('title') ?? '').trim();
		const excerpt = String(form.get('excerpt') ?? '').trim();
		// Browsers send textarea newlines as CRLF; store LF so paragraphs split.
		const body = String(form.get('body') ?? '')
			.replace(/\r\n?/g, '\n')
			.trim();
		const status = form.get('status') === 'published' ? 'published' : 'draft';
		const slugInput = String(form.get('slug') ?? '').trim();
		const refill = { id, title, excerpt, body, status, slug: slugInput };
		if (id && !UUID.test(id)) return fail(404, { message: 'Artikel tidak ditemukan.', ...refill });
		if (!title) return fail(400, { message: 'Judul wajib diisi.', ...refill });
		if (slugInput && !/[a-z0-9]/i.test(slugInput.normalize('NFD').replace(/[̀-ͯ]/g, '')))
			return fail(400, {
				message: 'Slug hanya boleh huruf a-z, angka, dan tanda hubung.',
				...refill
			});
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
						slug:
							existing.status === 'draft' && !existing.published_at && slugInput
								? slugify(slugInput)
								: existing.slug,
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
							? slugInput
								? 'Slug itu sudah dipakai artikel lain. Ubah slugnya.'
								: 'Slug dari judul ini sudah dipakai artikel lain. Ubah judulnya sedikit.'
							: 'Artikel tidak bisa disimpan. Coba lagi.',
					...refill
				});
		}
		redirect(
			303,
			`/dashboard/artikel?pesan=${status === 'published' ? 'terbit' : 'draf'}#main`
		);
	},
	remove: async ({ request, locals }) => {
		const { isAdmin } = await requireAdmin(locals);
		if (!isAdmin) return fail(403, { message: 'Hanya admin yang bisa menghapus artikel.', id: '', title: '', excerpt: '', body: '', status: 'draft', slug: '' });
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		if (!UUID.test(id)) return fail(404, { message: 'Artikel tidak ditemukan.', id: '', title: '', excerpt: '', body: '', status: 'draft', slug: '' });
		const { error, count } = await locals.supabase
			.from('articles')
			.delete({ count: 'exact' })
			.eq('id', id);
		if (error) return fail(400, { message: 'Artikel tidak bisa dihapus. Coba lagi.', id: '', title: '', excerpt: '', body: '', status: 'draft', slug: '' });
		if (!count) return fail(404, { message: 'Artikel tidak ditemukan.', id: '', title: '', excerpt: '', body: '', status: 'draft', slug: '' });
		redirect(303, '/dashboard/artikel?pesan=hapus#main');
	}
};
