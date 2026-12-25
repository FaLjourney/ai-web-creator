<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';

	const canonical = $derived(
		site.url.replace(/\/$/, '') +
			page.url.pathname +
			(page.url.pathname === '/artikel' && page.url.searchParams.get('page')
				? `?page=${page.url.searchParams.get('page')}`
				: '')
	);
	const article = $derived(page.data.article);
	const title = $derived(article?.title ?? page.data.title ?? site.name);
	const description = $derived(article?.excerpt || site.description);

	let { children } = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content="{site.url}/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
	{#if page.status < 400}<link rel="canonical" href={canonical} />{/if}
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
