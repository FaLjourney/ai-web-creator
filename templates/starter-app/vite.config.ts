import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// SvelteKit 3: adapter configured through the Vite plugin, no svelte.config.js.
export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter(),
			paths: { base: '', relative: false }
		})
	],
	test: {
		include: ['src/**/*.test.ts'],
		passWithNoTests: true
	}
});
