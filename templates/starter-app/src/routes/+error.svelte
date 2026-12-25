<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} · Halaman galat</title></svelte:head>

<main id="main" class="wrap">
	<h1>{page.status}</h1>
	<p>
		{page.status === 404
			? 'Halaman tidak ditemukan.'
			: page.status >= 500
				? 'Halaman ini tidak bisa dimuat sekarang. Periksa koneksi internetmu, lalu coba lagi.'
				: (page.error?.message ?? 'Terjadi galat.')}
	</p>
	<p><a href="/">Beranda</a> · <a href="/artikel">Artikel</a></p>
</main>

<style>
	.wrap {
		max-width: 44rem;
		margin-inline: auto;
		padding: 3rem 1.25rem var(--space-section);
	}
</style>
