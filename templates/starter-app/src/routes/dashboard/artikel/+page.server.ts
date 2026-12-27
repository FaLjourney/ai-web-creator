import { error as httpError, fail, redirect, type Cookies } from '@sveltejs/kit';
import { slugify, type Article } from '#lib/articles.ts';
import type { Actions, PageServerLoad } from './$types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireAdmin(locals: App.Locals) {
	const { user, authError } = await locals.safeGetSession();
	if (!user) return { signedIn: false, authError, isAdmin: false, roleError: false };
	const { data, error } = await locals.supabase
		.from('article_editors')
		.select('role')
		.eq('id', user.id)
		.maybeSingle();
	return { signedIn: true, authError, isAdmin: data?.role === 'admin', roleError: Boolean(error) };
}

// Kept in a cookie and shown once: not again after a reload or the Back button.
const note = (cookies: Cookies, message: string) => cookies.set('pesan', message, { path: '/', maxAge: 60 });

const failRemove = (status: number, message: string) =>
	fail(status, { message, removing: true, id: '', title: '', excerpt: '', body: '', status: 'draft', slug: '' });

export const load: PageServerLoad = async ({ locals, cookies, request }) => {
	const { signedIn, authError, isAdmin, roleError } = await requireAdmin(locals);
	// A failed save must come back with the writer's text, so a POST never ends at /login.
	if (!signedIn && request.method !== 'POST') {
		if (authError) httpError(503, 'Layanan login tidak bisa dihubungi. Coba lagi sebentar lagi.');
		redirect(303, '/login');
	}
	if (!isAdmin) return { title: 'Kelola artikel', signedIn, authError, isAdmin, roleError, notice: undefined, loadFailed: false, articles: [] as Article[] };
	const { data, error: loadError } = await locals.supabase
		.from('articles')
		.select('id, slug, title, excerpt, body, status, published_at')
		.order('created_at', { ascending: false });
	const notice = cookies.get('pesan');
	if (notice) cookies.delete('pesan', { path: '/' });
	return { title: 'Kelola artikel', signedIn, authError, isAdmin, roleError, notice, loadFailed: Boolean(loadError), articles: (data ?? []) as Article[] };
};

export const actions: Actions = {
	save: async ({ request, locals, cookies }) => {
		const { signedIn, authError, isAdmin, roleError } = await requireAdmin(locals);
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
		const refill = { id, title, excerpt, body, status, slug: slugInput };
		if (!signedIn && !authError) return fail(401, { message: 'Belum tersimpan: sesimu berakhir. Masuk lagi di tab baru.', ...refill });
		if (authError || roleError) return fail(503, { message: 'Belum tersimpan: layanan sedang terganggu. Coba lagi sebentar lagi.', ...refill });
		if (!isAdmin) return fail(403, { message: 'Hanya admin yang bisa menulis artikel.', ...refill });
		if (id && !UUID.test(id)) return fail(404, { message: 'Artikel tidak ditemukan.', ...refill });
		if (!title) return fail(400, { message: 'Judul wajib diisi.', ...refill });
		if (slugInput && !/[a-z0-9]/i.test(slugInput.normalize('NFD').replace(/[\u0300-\u036f]/g, '')))
			return fail(400, {
				message: 'Slug hanya boleh huruf a-z, angka, dan tanda hubung.',
				...refill
			});
		if ([...title].length > 200 || [...excerpt].length > 500 || [...body].length > 50000)
			return fail(400, { message: 'Judul maksimal 200 karakter, ringkasan 500, isi 50000.', ...refill });

		if (id) {
			// Editing keeps the slug and first publication date: shared links
			// and ordering must not move because of a typo fix.
			const { data: existing, error: readError } = await locals.supabase
				.from('articles')
				.select('slug, published_at, status')
				.eq('id', id)
				.maybeSingle();
			if (readError) return fail(503, { message: 'Belum tersimpan: layanan sedang terganggu. Coba lagi sebentar lagi.', ...refill });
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
		note(cookies, status === 'published' ? 'Artikel diterbitkan.' : 'Draft disimpan.');
		redirect(303, '/dashboard/artikel#main');
	},
	remove: async ({ request, locals, cookies }) => {
		const { signedIn, isAdmin, roleError } = await requireAdmin(locals);
		if (!signedIn || roleError) return failRemove(503, 'Belum dihapus: sesimu berakhir atau layanan sedang terganggu.');
		if (!isAdmin) return failRemove(403, 'Hanya admin yang bisa menghapus artikel.');
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		if (!UUID.test(id)) return failRemove(404, 'Artikel tidak ditemukan.');
		const { error, count } = await locals.supabase
			.from('articles')
			.delete({ count: 'exact' })
			.eq('id', id);
		if (error) return failRemove(400, 'Artikel tidak bisa dihapus. Coba lagi.');
		if (!count) return failRemove(404, 'Artikel tidak ditemukan.');
		note(cookies, 'Artikel dihapus.');
		redirect(303, '/dashboard/artikel#main');
	}
};
