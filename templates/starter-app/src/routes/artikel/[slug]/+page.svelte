<script lang="ts">
	let { data } = $props();
</script>

<svelte:head>
	<title>{data.article.title}</title>
	<meta name="description" content={data.article.excerpt} />
</svelte:head>

<main id="main" class="wrap">
	<p><a href="/artikel">← Semua artikel</a></p>
	<h1>{data.article.title}</h1>
	{#if data.article.excerpt}<p class="excerpt">{data.article.excerpt}</p>{/if}
	{#if data.article.body}
		{#each data.article.body.split(/\r?\n\s*\r?\n/) as paragraph, i (i)}
			<p>{paragraph}</p>
		{/each}
	{/if}
</main>

<style>
	.wrap {
		max-width: 44rem;
		margin-inline: auto;
		padding: 3rem 1.25rem var(--space-section);
	}
	.excerpt {
		color: var(--muted);
		font-size: 1.1rem;
	}
</style>
