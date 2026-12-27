import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// SvelteKit 3: adapter configured through the Vite plugin, no svelte.config.js.
export default defineConfig({
	plugins: [
		sveltekit({
			// Only on Vercel: locally the adapter refuses Node 25, and on Windows it also needs Developer Mode.
			adapter: process.env.VERCEL ? adapter() : undefined,
			paths: { base: '', relative: false }
		})
	],
	test: {
		include: ['src/**/*.test.ts'],
		passWithNoTests: true
	}
});
