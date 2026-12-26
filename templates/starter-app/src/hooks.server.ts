import { createServerClient } from '@supabase/ssr';
import type { Handle } from '@sveltejs/kit/hooks';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';

// The login library also works in the background. Without this, one request
// with a damaged session cookie stops the whole server.
if (!process.listenerCount('unhandledRejection'))
	process.on('unhandledRejection', (error) => console.error(error));

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createServerClient(
		PUBLIC_SUPABASE_URL,
		PUBLIC_SUPABASE_PUBLISHABLE_KEY,
		{
			cookies: {
				getAll: () => event.cookies.getAll(),
				setAll: (cookiesToSet, headers) => {
					for (const { name, value, options } of cookiesToSet) {
						event.cookies.set(name, value, { ...options, path: '/', httpOnly: true });
					}
				}
			}
		}
	);

	// getSession() trusts the cookie; getUser() validates with Supabase.
	// Authorization decisions use the validated user, never the raw session.
	event.locals.safeGetSession = async () => {
		const {
			data: { session }
		} = await event.locals.supabase.auth.getSession();
		if (!session) return { session: null, user: null, authError: false };
		const {
			data: { user },
			error
		} = await event.locals.supabase.auth.getUser();
		if (error || !user) return { session: null, user: null, authError: Boolean(error && !error.code) };
		return { session, user, authError: false };
	};

	const response = await resolve(event, {
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	});
	if (event.url.pathname.startsWith('/dashboard'))
		response.headers.set('cache-control', 'private, no-store');
	return response;
};
