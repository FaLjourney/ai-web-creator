import { createServerClient } from '@supabase/ssr';
import type { Handle } from '@sveltejs/kit/hooks';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import { attempt } from '#lib/server/throttle.ts';

// The login library also works in the background. Without this line, one request
// with a damaged session cookie stops the whole server.
if (!process.listenerCount('unhandledRejection')) process.on('unhandledRejection', (error) => console.error(error));

// Only these answers of the login service mean "signed out". Anything else says nothing about the
// visitor: no answer, a server error, a paused (540) or restricted (402) project, too many requests (429).
const unreachable = (error: { status?: number } | null) =>
	!!error && ![400, 401, 403, 404].includes(error.status ?? 0);

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createServerClient(
		PUBLIC_SUPABASE_URL,
		PUBLIC_SUPABASE_PUBLISHABLE_KEY,
		{
			global: {
				// Every request to Supabase passes here.
				fetch: async (input, init) => {
					const { pathname: path, search } = new URL(String(input));
					// The button "Keluar" must not wait for an outage to end: whoever closes the page before that stays signed in.
					// Only a POST: whoever opens this address through a link is not signing out.
					const leaving = event.request.method === 'POST' && event.url.search === '?/signout';
					const send = async () => {
						const response = await fetch(input, init).catch((error) => {
							// No answer at all: a wrong address, or Supabase is not running.
							console.error('Supabase', path, error.cause?.code ?? error.name);
							// The database library repeats a request that timed out three times, but not an aborted one.
							throw error.name === 'TimeoutError' ? new DOMException(error.message, 'AbortError') : error;
						});
						if (!response.ok) {
							const { error, code = error, error_code = code, message } = await response.clone().json().catch(() => ({}));
							// Messages of the login service can hold an email address. Without a code it is not
							// the login service that answers, for example "Invalid API key".
							console.error('Supabase', response.status, path, error_code, path.startsWith('/rest/') || !error_code ? message : '');
							// Such an answer says nothing about the visitor either: an outage, not "signed out".
							if (path.startsWith('/auth/') && !error_code && response.status !== 429) return new Response(null, { status: 503 });
						}
						return response;
					};
					// Supabase stops a query after 8 seconds. Without an answer after 15 none will come any more, and
					// the visitor would wait for minutes.
					init = { ...init, signal: AbortSignal.timeout(leaving ? 5_000 : 15_000) };
					if (path !== '/auth/v1/token') return send();
					// `search` counts passwords, token refreshes and confirmation codes apart: after someone's
					// wrong passwords, others behind the same address who are signed in must stay signed in.
					const refreshing = search === '?grant_type=refresh_token';
					const response = await attempt(`${search} ${event.getClientAddress()}`, send, refreshing).catch((error) => {
						if (leaving) return null;
						throw error;
					});
					// Refreshing a token: after a 429, 402 or 540 the login library signs the visitor out;
					// after a 503 it keeps the session and tries again for about 26 seconds.
					if (response && (response.ok || (refreshing ? !unreachable(response) : response.status !== 429))) return response;
					return Response.json({ error_code: 'over_request_rate_limit' }, { status: refreshing && !leaving ? 503 : 429 });
				}
			},
			cookies: {
				getAll: () => event.cookies.getAll(),
				setAll: (cookiesToSet, headers) => {
					try {
						for (const { name, value, options } of cookiesToSet) {
							event.cookies.set(name, value, { ...options, path: '/', httpOnly: true });
						}
						// "Do not cache": a cache would hand this session to the next visitor.
						event.setHeaders(headers);
						// Readable by the page (+layout.svelte): a new value means that what an open page shows
						// may be old. Here: someone signed in or out, or the token was refreshed (every hour).
						event.cookies.set('sesi', crypto.randomUUID(), { path: '/', httpOnly: false });
					} catch {
						// The response is already sent; the next request refreshes the token again.
					}
				}
			}
		}
	);

	// getSession() trusts the cookie; getUser() validates with Supabase.
	// Authorization decisions use the validated user, never the raw session.
	// authError: Supabase could not be reached, so nobody knows whether this visitor is signed in.
	event.locals.safeGetSession = async () => {
		const {
			data: { session },
			error: sessionError
		} = await event.locals.supabase.auth.getSession();
		if (!session) return { session: null, user: null, authError: unreachable(sessionError) };
		const {
			data: { user },
			error
		} = await event.locals.supabase.auth.getUser();
		if (error || !user) return { session: null, user: null, authError: unreachable(error) };
		return { session, user, authError: false };
	};

	const response = await resolve(event, {
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	});
	if (event.url.pathname.startsWith('/dashboard')) {
		response.headers.set('cache-control', 'private, no-store');
		// Something was saved or deleted. `serialize`: cookies.set() no longer works after resolve().
		if (event.request.method === 'POST' && response.status < 400)
			response.headers.append('set-cookie', event.cookies.serialize('sesi', crypto.randomUUID(), { path: '/', httpOnly: false }));
	}
	return response;
};
