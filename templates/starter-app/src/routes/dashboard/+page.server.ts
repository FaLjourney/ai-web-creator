import { error as httpError, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, request }) => {
	const { user, authError } = await locals.safeGetSession();
	// A failed save must come back with the visitor's text, so a POST never ends at /login.
	if (!user && request.method === 'POST')
		return { title: 'Dashboard', email: null, notes: [], authError, loadError: 'Catatan tidak bisa dimuat sekarang.' };
	if (authError) httpError(503, 'Layanan login tidak bisa dihubungi. Coba lagi sebentar lagi.');
	if (!user) redirect(303, '/login');
	const { data: notes, error } = await locals.supabase
		.from('notes')
		.select('id, title, body, created_at')
		.order('created_at', { ascending: false });
	return {
		title: 'Dashboard',
		email: user.email,
		notes: notes ?? [],
		authError,
		loadError: error
			? 'Catatan tidak bisa dimuat sekarang. Coba lagi sebentar lagi. Bila aplikasi baru dipasang, periksa semua migrasi sudah dijalankan.'
			: null
	};
};

export const actions: Actions = {
	add: async ({ request, locals }) => {
		const { user, authError } = await locals.safeGetSession();
		const form = await request.formData();
		const title = String(form.get('title') ?? '').trim();
		// Browsers count a line break as one character but send two.
		const body = String(form.get('body') ?? '').replace(/\r\n?/g, '\n').trim();
		const owner = String(form.get('owner') ?? '');
		const refill = { title, body, owner };
		if (!user)
			return fail(authError ? 503 : 401, {
				message: authError
					? 'Belum tersimpan: layanan login tidak bisa dihubungi. Tulisanmu masih ada di form ini, coba lagi sebentar lagi.'
					: 'Belum tersimpan: sesimu berakhir. Tulisanmu masih ada di form ini. Masuk lagi di tab baru, lalu simpan sekali lagi.',
				...refill
			});
		// The form names the account that opened it: someone else may have signed in from another tab since.
		if (owner !== (user.email ?? ''))
			return fail(409, {
				message: `Belum tersimpan: yang sedang masuk di browser ini adalah ${user.email}. Simpan sekali lagi bila catatan ini memang untuk akun itu.`,
				...refill,
				owner: user.email
			});
		if (!title) return fail(400, { message: 'Judul wajib diisi.', ...refill });
		if ([...title].length > 200 || [...body].length > 5000)
			return fail(400, { message: 'Judul maksimal 200 karakter, isi maksimal 5000 karakter.', ...refill });
		const { error } = await locals.supabase
			.from('notes')
			.insert({ user_id: user.id, title, body });
		if (error) return fail(400, { message: 'Catatan tidak bisa disimpan. Coba lagi.', ...refill });
		return { message: 'Catatan ditambah.' };
	},
	remove: async ({ request, locals }) => {
		const { user } = await locals.safeGetSession();
		if (!user) return fail(401, { message: 'Belum dihapus: sesimu berakhir atau layanan login terganggu.' });
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
			return fail(404, { message: 'Catatan tidak ditemukan atau bukan milikmu.' });
		// RLS also restricts this to the owner's rows; the eq is belt and braces.
		const { error, count } = await locals.supabase
			.from('notes')
			.delete({ count: 'exact' })
			.eq('id', id)
			.eq('user_id', user.id);
		if (error) return fail(400, { message: 'Catatan tidak bisa dihapus. Coba lagi.' });
		if (!count) return fail(404, { message: 'Catatan tidak ditemukan atau bukan milikmu.' });
		return { message: 'Catatan dihapus.' };
	},
	signout: async ({ locals }) => {
		await locals.supabase.auth.signOut({ scope: 'local' });
		redirect(303, '/');
	}
};
