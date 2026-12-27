<script lang="ts">
	let { data, form } = $props();
	// "Draft disimpan." disappears as soon as there is new text.
	let notice = $derived(data.notice);
	// bind:value and defaultValue keep text typed before JavaScript was ready; value={…} would overwrite it.
	// No maxlength on long texts: the browser would cut off pasted text without a word. The server tells the limit.
	// autocomplete="off": after Back, the browser would fill the text of the previous account into these forms.
	// The key is the id of the article, or '' for a new one.
	const typed = $state<Record<string, string | undefined>>({});
	// The answer to a save has no form of its own when that form is not on this page.
	const noForm = $derived(
		form?.message &&
			(!data.isAdmin || 'removing' in form || (form.id && !data.articles.some((a) => a.id === form.id)))
	);
</script>

<main id="main" class="wrap" oninput={() => (notice = undefined)}>
	<p><a href="/dashboard">← Dashboard</a></p>
	<h1>Artikel</h1>
	{#if noForm}
		<p role="alert">{form?.message}</p>
		{#if form?.title || form?.body}
			<label>
				Tulisanmu belum tersimpan. Salin dari kotak ini sebelum meninggalkan halaman.
				<textarea readonly rows="8" value={[form.title, form.excerpt, form.body].filter(Boolean).join('\n\n')}></textarea>
			</label>
		{/if}
	{/if}
	{#if data.roleError}
		<p>Tabel editor artikel tidak bisa dibaca. Coba lagi sebentar lagi. Bila aplikasi baru dipasang, periksa migrasi 0004 dan 0005 sudah dijalankan.</p>
	{:else if data.signedIn && !data.isAdmin}
		<p>
			Akunmu belum admin. Minta pemilik situs menaikkan peranmu di tabel
			<code>article_editors</code>, atau jalankan SQL "First admin" di README.
		</p>
	{:else if !data.signedIn && !data.authError}
		<p><a href="/login" target="_blank">Masuk lagi di tab baru</a></p>
	{:else if data.isAdmin}
		{#if notice}<p role="status">{notice}</p>{/if}
		{#if data.loadFailed}<p role="alert">Daftar artikel tidak bisa dimuat sekarang.</p>{/if}
		<form method="POST" action="?/save" class="editor" autocomplete="off">
			<h2>Artikel baru</h2>
			{#if form?.message && !form.id && !noForm}<p role="alert">{form.message}</p>{/if}
			<label>Judul <input name="title" required maxlength="200" defaultValue={!form?.id ? (form?.title ?? '') : ''} /></label>
			<label>Ringkasan <input name="excerpt" defaultValue={!form?.id ? (form?.excerpt ?? '') : ''} /></label>
			<label>Slug (kosong = dari judul) <input name="slug" maxlength="80" defaultValue={!form?.id ? (form?.slug ?? '') : ''} /></label>
			<label>Isi <textarea name="body" rows="8" bind:value={() => typed[''] ?? (form?.id ? '' : (form?.body ?? '')), (v) => (typed[''] = v)}></textarea></label>
			<label>
				Status
				<select name="status" defaultValue={!form?.id ? (form?.status ?? 'draft') : 'draft'}>
					<option value="draft">Draft</option>
					<option value="published">Terbit</option>
				</select>
			</label>
			<button type="submit">Simpan</button>
		</form>

		<ul class="list">
			{#each data.articles as article (article.id)}
				<li>
					<form method="POST" action="?/save#artikel-{article.id}" class="editor" autocomplete="off" id="artikel-{article.id}" aria-label="Sunting {article.title}">
						{#if form?.message && form.id === article.id}<p role="alert">{form.message}</p>{/if}
						<input type="hidden" name="id" value={article.id} />
						<p class="meta">
							{article.status === 'published' ? 'Terbit' : 'Draft'}
							{#if article.status === 'published'}
								· <a href="/artikel/{article.slug}">/artikel/{article.slug}</a>
							{/if}
						</p>
						<label>Judul <input name="title" required maxlength="200" defaultValue={form?.id === article.id ? form.title : article.title} /></label>
						<label>Ringkasan <input name="excerpt" defaultValue={form?.id === article.id ? form.excerpt : article.excerpt} /></label>
						{#if article.status === 'draft' && !article.published_at}
							<label>Slug <input name="slug" maxlength="80" defaultValue={form?.id === article.id ? form.slug : article.slug} /></label>
						{:else if article.status === 'draft'}
							<p class="meta">Alamat /artikel/{article.slug} tetap, karena artikel ini pernah terbit.</p>
						{/if}
						<label>Isi <textarea name="body" rows="6" bind:value={() => typed[article.id] ?? (form?.id === article.id ? form.body : article.body), (v) => (typed[article.id] = v)}></textarea></label>
						<label>
							Status
							<select name="status" defaultValue={form?.id === article.id ? form.status : article.status}>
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
				{#if !data.loadFailed}<li><p>Belum ada artikel.</p></li>{/if}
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
