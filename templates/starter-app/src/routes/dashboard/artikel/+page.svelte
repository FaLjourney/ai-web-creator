<script lang="ts">
	import { beforeNavigate } from '$app/navigation';

	let { data, form } = $props();
	const berubah = new Set<EventTarget | null>();
	beforeNavigate(({ type, cancel }) => {
		if (!berubah.size || document.body.hidden) return;
		if (type === 'leave' || !confirm('Ada tulisan yang belum disimpan. Tinggalkan halaman ini?'))
			cancel();
	});
	function kirim(e: SubmitEvent) {
		if (e.defaultPrevented) return;
		const lain = [...berubah].some((f) => f !== e.target);
		if (lain && !confirm('Tulisan di form lain belum disimpan dan akan hilang. Lanjutkan?'))
			e.preventDefault();
		else berubah.clear();
	}
</script>

<main id="main" class="wrap" oninput={(e) => berubah.add((e.target as HTMLInputElement).form)} onsubmit={kirim}>
	<p><a href="/dashboard">← Dashboard</a></p>
	<h1>Artikel</h1>
	{#if data.roleError}
		<p>Tabel editor artikel belum bisa dibaca. Periksa migrasi 0004 sudah dijalankan.</p>
	{:else if !data.isAdmin}
		<p>
			Akunmu belum admin. Minta pemilik situs menaikkan peranmu di tabel
			<code>article_editors</code>, atau jalankan SQL promosi admin di migrasi 0004.
		</p>
	{:else}
		{#if data.notice}<p role="status">{data.notice}</p>{/if}
		{#if form?.message && form.id && !data.articles.some((a) => a.id === form.id)}
			<p role="alert">{form.message} Salin tulisanmu dari kotak ini sebelum meninggalkan halaman.</p>
			<textarea readonly rows="8">{form.title}\n\n{form.body}</textarea>
		{/if}
		{#if data.loadFailed}<p role="alert">Daftar artikel tidak bisa dimuat sekarang.</p>{/if}
		<form method="POST" action="?/save" class="editor">
			<h2>Artikel baru</h2>
			{#if form?.message && !form.id}<p role="alert">{form.message}</p>{/if}
			<label>Judul <input name="title" required maxlength="200" value={!form?.id ? (form?.title ?? '') : ''} /></label>
			<label>Ringkasan <input name="excerpt" maxlength="500" value={!form?.id ? (form?.excerpt ?? '') : ''} /></label>
			<label>Slug (kosong = dari judul) <input name="slug" maxlength="80" value={!form?.id ? (form?.slug ?? '') : ''} /></label>
			<label>Isi <textarea name="body" rows="8" maxlength="50000">{!form?.id ? (form?.body ?? '') : ''}</textarea></label>
			<label>
				Status
				<select name="status" value={!form?.id ? (form?.status ?? 'draft') : 'draft'}>
					<option value="draft">Draft</option>
					<option value="published">Terbit</option>
				</select>
			</label>
			<button type="submit">Simpan</button>
		</form>

		<ul class="list">
			{#each data.articles as article (article.id)}
				<li>
					<form method="POST" action="?/save#artikel-{article.id}" class="editor" id="artikel-{article.id}" aria-label="Sunting {article.title}">
						{#if form?.message && form.id === article.id}<p role="alert">{form.message}</p>{/if}
						<input type="hidden" name="id" value={article.id} />
						<p class="meta">
							{article.status === 'published' ? 'Terbit' : 'Draft'}
							{#if article.status === 'published'}
								· <a href="/artikel/{article.slug}">/artikel/{article.slug}</a>
							{/if}
						</p>
						<label>Judul <input name="title" required maxlength="200" value={form?.id === article.id ? form.title : article.title} /></label>
						<label>Ringkasan <input name="excerpt" maxlength="500" value={form?.id === article.id ? form.excerpt : article.excerpt} /></label>
						{#if article.status === 'draft' && !article.published_at}
							<label>Slug <input name="slug" maxlength="80" value={form?.id === article.id ? form.slug : article.slug} /></label>
						{/if}
						<label>Isi <textarea name="body" rows="6" maxlength="50000">{form?.id === article.id ? form.body : article.body}</textarea></label>
						<label>
							Status
							<select name="status" value={form?.id === article.id ? form.status : article.status}>
								<option value="draft">Draft</option>
								<option value="published">Terbit</option>
							</select>
						</label>
						<button type="submit">Simpan perubahan</button>
					</form>
					<form method="POST" action="?/remove" onsubmit={(e) => { if (!confirm(`Hapus artikel "${article.title}"?`)) e.preventDefault(); }}>
						<input type="hidden" name="id" value={article.id} />
						<button class="ghost" type="submit" aria-label="Hapus {article.title}">Hapus</button>
					</form>
				</li>
			{:else}
				<li><p>Belum ada artikel.</p></li>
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
	.editor {
		display: grid;
		gap: 0.8rem;
		margin: 1.5rem 0;
	}
	label {
		display: grid;
		gap: 0.35rem;
	}
	input,
	textarea,
	select {
		font: inherit;
		padding: 0.7rem;
		border: 1px solid var(--border);
		border-radius: 0.35rem;
	}
	button {
		font: inherit;
		font-weight: 600;
		padding: 0.75rem 1.2rem;
		border-radius: 0.35rem;
		border: 0;
		background: var(--accent);
		color: var(--on-accent);
		cursor: pointer;
		justify-self: start;
	}
	.ghost {
		background: none;
		color: var(--text);
		border: 1px solid var(--border);
	}
	.list {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.list li {
		border-top: 1px solid var(--border);
		padding: 1rem 0;
	}
	.meta {
		color: var(--muted);
		margin: 0;
	}
</style>
