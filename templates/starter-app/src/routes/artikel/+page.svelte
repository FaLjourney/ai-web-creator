<script lang="ts">
	let { data } = $props();
</script>

<main id="main" class="wrap">
	<h1>Artikel</h1>
	{#if !data.configured}
		<p>
			CMS belum dikonfigurasi. Isi <code>PUBLIC_SANITY_PROJECT_ID</code> di
			<code>.env</code> untuk membaca konten terbit dari Sanity.
		</p>
	{:else if data.failed}
		<p>Artikel tidak bisa dimuat sekarang. Coba lagi sebentar lagi.</p>
	{:else if data.articles.length === 0}
		<p>Belum ada artikel terbit di Sanity.</p>
	{:else}
		<ul>
			{#each data.articles as article, i (i)}
				<li>
					<h2><a href="/artikel/{article.slug}">{article.title}</a></h2>
					{#if article.excerpt}<p>{article.excerpt}</p>{/if}
				</li>
			{/each}
		</ul>
	{/if}
</main>

<style>
	.wrap {
		max-width: 52rem;
		margin-inline: auto;
		padding: 3rem 1.25rem var(--space-section);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		border-top: 1px solid var(--border);
		padding: 1.2rem 0;
	}
	h2 {
		margin: 0 0 0.4rem;
	}
	p {
		color: var(--muted);
	}
</style>
