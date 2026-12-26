import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, request }) => {
	const { user, authError } = await locals.safeGetSession();
	if (!user && request.method === 'GET' && !authError) redirect(303, '/login');
	if (!user)
		return {
			title: 'Dashboard',
			email: null,
			notes: [],
			loadError: authError
				? 'Layanan login tidak bisa dihubungi sekarang.'
				: 'Sesi berakhir. Masuk lagi untuk melanjutkan.'
		};
	const { data: notes, error } = await locals.supabase
		.from('notes')
		.select('id, title, body, created_at')
		.order('created_at', { ascending: false });
	return {
		title: 'Dashboard',
		email: user.email,
		notes: notes ?? [],
		loadError: error ? 'Catatan tidak bisa dimuat. Periksa migrasi database sudah dijalankan.' : null
	};
};

export const actions: Actions = {
	add: async ({ request, locals }) => {
		const form = await request.formData();
		const title = String(form.get('title') ?? '').trim();
		const body = String(form.get('body') ?? '').trim().replace(/\r\n?/g, '\n');
		const { user, authError } = await locals.safeGetSession();
		if (!user)
			return fail(503, {
				message: authError
					? 'Belum tersimpan: layanan login tidak bisa dihubungi. Tulisanmu tetap di form ini.'
					: 'Belum tersimpan: sesi berakhir. Masuk lagi, lalu simpan ulang tulisan ini.',
				title,
				body
			});
		const owner = String(form.get('owner') ?? '');
		if (owner && owner !== user.email)
			return fail(409, {
				message: `Belum tersimpan: akun berganti menjadi ${user.email}. Tulisanmu tetap di form ini.`,
				title,
				body
			});
		if (!title) return fail(400, { message: 'Judul wajib diisi.', title, body });
		if ([...title].length > 200 || [...body].length > 5000)
			return fail(400, {
				message: 'Judul maksimal 200 karakter, isi maksimal 5000 karakter.',
				title,
				body
			});
		const { error } = await locals.supabase
			.from('notes')
			.insert({ user_id: user.id, title, body });
		if (error) return fail(400, { message: 'Catatan tidak bisa disimpan. Coba lagi.', title, body });
		return { message: 'Catatan ditambah.' };
	},
	remove: async ({ request, locals }) => {
		const { user } = await locals.safeGetSession();
		if (!user) redirect(303, '/login');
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
