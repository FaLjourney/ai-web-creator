<script lang="ts">
	import '../app.css';
	import { site } from '#lib/site.ts';

	let { children } = $props();
</script>

<svelte:head>
	<title>{site.name}</title>
	<meta name="description" content={site.description} />
	<meta property="og:title" content={site.name} />
	<meta property="og:description" content={site.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={site.url} />
	<meta property="og:image" content="{site.url}/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<link rel="canonical" href={site.url} />
</svelte:head>

<a class="skip" href="#main">Lewati ke konten</a>
{@render children()}

<style>
	.skip {
		position: absolute;
		left: -9999px;
		top: 0;
		background: var(--text);
		color: var(--bg);
		padding: 0.5rem 1rem;
		z-index: 10;
	}
	.skip:focus {
		left: 0;
	}
</style>
