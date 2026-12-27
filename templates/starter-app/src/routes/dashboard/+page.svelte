<script lang="ts">
	let { data, form } = $props();
	// bind:value and defaultValue keep text typed before JavaScript was ready; value={…} would overwrite it.
	// No maxlength on long texts: the browser would cut off pasted text without a word. The server tells the limit.
	// autocomplete="off": after Back, the browser would fill the text of the previous account into this form.
	let body = $state<string>();
</script>

<main id="main" class="dash">
	<header>
		<div>
			<h1>Dashboard</h1>
			<p class="muted">{#if data.email}Masuk sebagai {data.email}.{/if} Catatan di bawah hanya milikmu. <a href="/dashboard/artikel">Kelola artikel</a></p>
		</div>
		<form method="POST" action="?/signout"><button class="ghost" type="submit">Keluar</button></form>
	</header>

	{#if data.loadError}
		<p role="alert">{data.loadError}</p>
	{/if}
	{#if form?.message}<p role="status">{form.message}</p>{/if}
	{#if !data.email && !data.authError}<p><a href="/login" target="_blank">Masuk lagi di tab baru</a></p>{/if}

	<!-- Without an account and without text to give back, a new note would belong to nobody. -->
	{#if data.email || form?.title || form?.body}
		<form method="POST" action="?/add" class="add" autocomplete="off">
			<input type="hidden" name="owner" value={form?.owner ?? data.email} />
			<label>Judul <input name="title" required maxlength="200" defaultValue={form?.title ?? ''} /></label>
			<label>Isi <textarea name="body" rows="3" bind:value={() => body ?? form?.body ?? '', (v) => (body = v)}></textarea></label>
			<button type="submit">Tambah catatan</button>
		</form>
	{/if}

	<ul class="notes">
		{#each data.notes as note (note.id)}
			<li>
				<div>
					<h2>{note.title}</h2>
					{#if note.body}<p>{note.body}</p>{/if}
				</div>
				<form method="POST" action="?/remove" onsubmit={(e) => { if (!confirm(`Hapus catatan "${note.title}"?`)) e.preventDefault(); }}>
					<input type="hidden" name="id" value={note.id} />
					<button class="ghost" type="submit" aria-label="Hapus {note.title}">Hapus</button>
				</form>
			</li>
		{:else}
			{#if !data.loadError}<li><p class="muted">Belum ada catatan.</p></li>{/if}
		{/each}
	</ul>
</main>

<style>
	.dash {
		max-width: 52rem;
		margin-inline: auto;
		padding: 3rem 1.25rem var(--space-section);
	}
	header {
		display: flex;
		justify-content: space-between;
		align-items: start;
		gap: 1rem;
	}
	h1 {
		margin: 0 0 0.4rem;
		font-family: var(--font-display);
	}
	.muted {
		color: var(--muted);
	}
	.add {
		display: grid;
		gap: 0.9rem;
		margin: 2rem 0;
	}
	label {
		display: grid;
		gap: 0.35rem;
	}
	input,
	textarea {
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
	.notes {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.notes li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		border-top: 1px solid var(--border);
		padding: 1rem 0;
	}
	.notes h2 {
		margin: 0 0 0.3rem;
		font-size: 1.1rem;
	}
	.notes p {
		white-space: pre-line;
		margin: 0;
		color: var(--muted);
	}
</style>
