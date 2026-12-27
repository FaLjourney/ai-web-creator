import { expect, test } from 'vitest';
import { attempt, tooOften } from './throttle.ts';

/** How many of 300 attempts reach Supabase when it always gives this answer. */
async function reached(status: number, refreshing = false) {
	let count = 0;
	for (let i = 0; i < 300; i++)
		if (await attempt(`visitor ${status} ${refreshing}`, async () => new Response(null, { status }), refreshing)) count++;
	return count;
}

test('limits signing in per visitor', async () => {
	expect(await reached(200)).toBe(60);
	expect(await reached(400)).toBe(20);
	expect(await reached(429)).toBe(240);
	// A visitor can cause a 500, for example with a zero byte in the email address.
	expect(await reached(500)).toBe(20);
	// An outage is not the visitor's fault, and the login library repeats a refresh by itself.
	expect(await reached(503, true)).toBe(300);
});

test('limits the forms that send email', () => {
	expect(Array.from({ length: 25 }, () => tooOften('visitor')).filter(Boolean)).toHaveLength(5);
	expect(tooOften('someone else')).toBe(false);
});
