<script lang="ts">
	import { page } from '$app/state';
</script>

<main id="main" class="wrap">
	<h1>{page.status}</h1>
	<p>{page.error?.message ?? 'Halaman tidak ditemukan.'}</p>
	<p><a href="/">Beranda</a> · <a href="/artikel">Artikel</a></p>
</main>

<style>
	.wrap {
		max-width: 44rem;
		margin-inline: auto;
		padding: 3rem 1.25rem var(--space-section);
	}
</style>
