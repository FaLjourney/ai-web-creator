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
			options: { emailRedirectTo: `${url.origin}/auth/callback` }
		});
		if (error) {
			const messages: Record<string, string> = {
				weak_password: 'Kata sandi terlalu lemah atau terlalu pendek.',
				over_email_send_rate_limit: 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.',
				email_address_invalid: 'Alamat email tidak valid.',
				signup_disabled: 'Pendaftaran sedang ditutup.'
			};
			return fail(400, {
				message:
					messages[error.code ?? ''] ??
					'Akun tidak bisa dibuat. Periksa email dan kata sandi, lalu coba lagi.'
			});
		}
		return { message: 'Akun dibuat. Periksa email untuk konfirmasi, atau langsung masuk bila konfirmasi dimatikan.' };
	}
};
