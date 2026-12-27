import { fail, redirect } from '@sveltejs/kit';
import { tooOften } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, request }) => {
	const { user } = await locals.safeGetSession();
	// After a POST the visitor must read the answer, also when someone else signed in from another tab.
	if (user && request.method !== 'POST') redirect(303, '/dashboard');
	const konfirmasi = url.searchParams.get('konfirmasi');
	return {
		title: 'Masuk',
		notice:
			konfirmasi === 'kedaluwarsa'
				? 'Tautan konfirmasi sudah tidak berlaku. Coba masuk dulu; bila belum terkonfirmasi, kirim ulang di bawah.'
				: konfirmasi === 'gagal'
					? 'Tautan konfirmasi tidak bisa dipakai di browser ini. Emailmu mungkin sudah terkonfirmasi, coba masuk langsung.'
					: null
	};
};

// Only for the forms that send email; hooks.server.ts limits signing in.
const throttle = (getClientAddress: () => string, email: string) =>
	tooOften(getClientAddress())
		? fail(429, { email, message: 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.' })
		: null;

export const actions: Actions = {
	signin: async ({ request, locals }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '');
		const password = String(form.get('password') ?? '');
		const { error } = await locals.supabase.auth.signInWithPassword({ email, password });
		if (error)
			return fail(400, {
				email,
				message:
					error.code === 'over_request_rate_limit'
						? 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.'
						: error.code === 'email_not_confirmed'
						? 'Email belum dikonfirmasi. Buka tautan konfirmasi di emailmu dulu.'
						: error.status === 0 || !error.code
							? 'Tidak bisa menghubungi layanan masuk. Coba lagi sebentar lagi.'
							: 'Email atau kata sandi tidak cocok.'
			});
		redirect(303, '/dashboard');
	},
	signup: async ({ request, locals, url, getClientAddress }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '');
		const password = String(form.get('password') ?? '');
		const limited = throttle(getClientAddress, email);
		if (limited) return limited;
		const { data, error } = await locals.supabase.auth.signUp({
			email,
			password,
			options: { emailRedirectTo: `${url.origin}/auth/callback` }
		});
		if (error) {
			const messages: Record<string, string> = {
				weak_password: 'Kata sandi terlalu lemah atau terlalu pendek.',
				over_email_send_rate_limit: 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.',
				email_address_invalid: 'Alamat email tidak valid.',
				signup_disabled: 'Pendaftaran sedang ditutup.',
				email_address_not_authorized:
					'Alamat email ini belum diizinkan menerima email dari proyek ini.',
				over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.',
				captcha_failed: 'Verifikasi captcha gagal. Coba lagi.',
				user_already_exists: 'Email ini sudah terdaftar. Coba masuk.',
				validation_failed: 'Email atau kata sandi tidak memenuhi syarat. Periksa keduanya.'
			};
			return fail(400, {
				email,
				message: !error.code
					? 'Tidak bisa menghubungi layanan pendaftaran. Coba lagi sebentar lagi.'
					: (messages[error.code ?? ''] ??
					'Akun tidak bisa dibuat. Periksa email dan kata sandi, lalu coba lagi.')
			});
		}
		// Without email confirmation in Supabase, the new account is signed in at once.
		if (data.session) redirect(303, '/dashboard');
		// Supabase answers the same for an email that already has an account, on purpose.
		return { email, message: 'Periksa emailmu untuk tautan konfirmasi. Tidak ada email yang datang? Mungkin kamu sudah punya akun: coba masuk dengan kata sandi lamamu.' };
	},
	resend: async ({ request, locals, url, getClientAddress }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '');
		if (!email) return fail(400, { email, message: 'Isi email untuk mengirim ulang konfirmasi.' });
		const limited = throttle(getClientAddress, email);
		if (limited) return limited;
		const { error } = await locals.supabase.auth.resend({
			type: 'signup',
			email,
			options: { emailRedirectTo: `${url.origin}/auth/callback` }
		});
		if (error)
			return fail(400, {
				email,
				message:
					error.code === 'over_email_send_rate_limit'
						? 'Terlalu banyak email terkirim. Tunggu sebentar, lalu coba lagi.'
						: 'Email konfirmasi tidak bisa dikirim sekarang.'
			});
		return { email, message: 'Bila email ini terdaftar dan belum dikonfirmasi, tautan konfirmasi dikirim ulang.' };
	}
};
