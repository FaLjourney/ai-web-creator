import { createClient, type SanityClient } from '@sanity/client';

// Public read client: project id and dataset are public values, published
// content only. Write tokens never belong in this app or the repo.
export function sanityClient(): SanityClient | null {
	const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
	const dataset = process.env.PUBLIC_SANITY_DATASET ?? 'production';
	if (!projectId) return null;
	return createClient({ projectId, dataset, apiVersion: '2026-01-01', useCdn: true });
}

export type Article = {
	title: string;
	slug: string;
	excerpt?: string;
	body?: string;
	publishedAt?: string;
};
