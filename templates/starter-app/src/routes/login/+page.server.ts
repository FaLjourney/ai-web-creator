import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const { user } = await locals.safeGetSession();
	if (user) redirect(303, '/dashboard');
	return {};
};

export const actions: Actions = {
	signin: async ({ request, locals }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '');
		const password = String(form.get('password') ?? '');
		const { error } = await locals.supabase.auth.signInWithPassword({ email, password });
		if (error) return fail(400, { message: 'Email atau kata sandi tidak cocok.' });
		redirect(303, '/dashboard');
	},
	signup: async ({ request, locals, url }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '');
		const password = String(form.get('password') ?? '');
		const { error } = await locals.supabase.auth.signUp({
			email,
			password,
			options: { emailRedirectTo: `${url.origin}/dashboard` }
		});
		if (error) return fail(400, { message: 'Akun tidak bisa dibuat. Periksa email dan kata sandi, lalu coba lagi.' });
		return { message: 'Akun dibuat. Periksa email untuk konfirmasi, atau langsung masuk bila konfirmasi dimatikan.' };
	}
};
