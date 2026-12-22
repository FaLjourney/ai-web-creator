// Single source for site identity. Fill from the brief; the checker fails
// the build while placeholders remain in a production build.
export const site = {
	name: '__SITE_NAME__',
	description: '__SITE_DESCRIPTION__',
	// Canonical origin without trailing slash, e.g. https://example.com
	url: '__SITE_URL__',
	lang: 'id'
} as const;
