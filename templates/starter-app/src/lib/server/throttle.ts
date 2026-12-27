// Supabase limits requests per IP address and every request here comes from
// this server, so one visitor could use up everyone's quota.
// shortcut: in-memory per process; move to the database with several servers.
const visitors = new Map<string, { sent: number[]; refused: number[]; full: number[]; busy: number }>();

function find(key: string) {
	if (visitors.size > 10_000) visitors.clear();
	const visitor = visitors.get(key) ?? { sent: [], refused: [], full: [], busy: 0 };
	const recent = (time: number) => time > Date.now() - 5 * 60_000;
	visitor.sent = visitor.sent.filter(recent);
	visitor.refused = visitor.refused.filter(recent);
	visitor.full = visitor.full.filter(recent);
	visitors.set(key, visitor);
	return visitor;
}

/** For the forms that send email: 20 attempts in 5 minutes. */
export function tooOften(key: string) {
	const { sent } = find(key);
	if (sent.length >= 20) return true;
	sent.push(Date.now());
	return false;
}

/**
 * For signing in: 20 refused attempts in 5 minutes, or 60 in all, so that a whole class behind
 * one address can sign in. Gives null when that is used up. A refusal counts once its answer
 * is there: of the attempts sent at the same moment, up to 60 get through.
 */
export async function attempt(key: string, send: () => Promise<Response>, refreshing: boolean) {
	const visitor = find(key);
	if (visitor.refused.length >= 20 || visitor.full.length >= 240 || visitor.sent.length + visitor.busy >= 60)
		return null;
	visitor.busy++;
	try {
		const response = await send();
		// 429: others used up the quota. That is not this visitor's fault, so it is not counted as an
		// attempt. It has its own limit, or someone who never stops trying would take every place that
		// comes free: 240 is 30 visitors times 8 tries to refresh a token.
		// 5xx: an outage. Not counted for a refresh, which the login library repeats by itself. Counted
		// for a password or a code: a zero byte in the email address is enough to get a 500, and that
		// attempt uses the quota too.
		if (response.status === 429) visitor.full.push(Date.now());
		else if (response.status < 500 || !refreshing) {
			visitor.sent.push(Date.now());
			if (!response.ok) visitor.refused.push(Date.now());
		}
		return response;
	} finally {
		visitor.busy--;
	}
}
