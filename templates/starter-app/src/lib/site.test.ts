import { describe, expect, it } from 'vitest';
import { site } from './site';

describe('site config', () => {
	it('has a name and description', () => {
		expect(site.name.length).toBeGreaterThan(0);
		expect(site.description.length).toBeGreaterThan(0);
	});

	it('url has no trailing slash', () => {
		expect(site.url.endsWith('/')).toBe(false);
	});
});
