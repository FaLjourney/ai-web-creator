<script lang="ts">
	import { page } from '$app/state';

	// 500 is also what a visitor sees when their own connection drops. 503 carries our own sentence.
	const kalimat: Record<number, string> = {
		400: 'Alamat ini tidak bisa dibaca. Periksa penulisannya.',
		404: 'Halaman tidak ditemukan.',
		405: 'Halaman ini tidak menerima kiriman form.',
		500: 'Halaman ini tidak bisa dimuat sekarang. Coba lagi sebentar lagi. Bila tetap gagal, periksa koneksi internetmu.'
	};
</script>

<main id="main" class="wrap">
	<h1>{page.status}</h1>
	<p>{kalimat[page.status] ?? page.error?.message ?? 'Terjadi galat.'}</p>
	<p><a href="/">Beranda</a> · <a href="/artikel">Artikel</a></p>
</main>

<style>
	.wrap {
		max-width: 44rem;
		margin-inline: auto;
		padding: 3rem 1.25rem var(--space-section);
	}
</style>
