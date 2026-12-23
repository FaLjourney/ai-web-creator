import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// Email confirmation and magic links land here with a PKCE code; exchange
// it for a session cookie, then continue to the dashboard. Register this
// URL in Supabase Auth > Redirect URLs for every origin you deploy.
export const GET: RequestHandler = async ({ url, locals }) => {
	if (url.searchParams.get('error_code') === 'otp_expired')
		redirect(303, '/login?konfirmasi=kedaluwarsa');
	const code = url.searchParams.get('code');
	if (code) {
		const { error } = await locals.supabase.auth.exchangeCodeForSession(code);
		if (!error) redirect(303, '/dashboard');
	}
	redirect(303, '/login?konfirmasi=gagal');
};
