<script lang="ts">
	let { data, form } = $props();
</script>

<main id="main" class="auth">
	<h1>Masuk</h1>
	{#if data.notice}<p role="status">{data.notice}</p>{/if}
	{#if form?.message}<p role="status">{form.message}</p>{/if}
	<form method="POST" action="?/signin">
		<label>Email <input name="email" type="email" required autocomplete="email" defaultValue={form?.email ?? ''} /></label>
		<label>
			Kata sandi
			<input name="password" type="password" required minlength="8" autocomplete="current-password" />
		</label>
		<button type="submit">Masuk</button>
		<button type="submit" formaction="?/signup" class="ghost">Buat akun</button>
		<button type="submit" formaction="?/resend" class="ghost" formnovalidate>
			Kirim ulang email konfirmasi
		</button>
	</form>
</main>

<style>
	.auth {
		max-width: 24rem;
		margin-inline: auto;
		padding: var(--space-section) 1.25rem;
	}
	form {
		display: grid;
		gap: 1rem;
	}
	label {
		display: grid;
		gap: 0.35rem;
	}
	input {
		font: inherit;
		padding: 0.7rem;
		border: 1px solid var(--border);
		border-radius: 0.35rem;
	}
	button {
		font: inherit;
		font-weight: 600;
		padding: 0.8rem;
		border-radius: 0.35rem;
		border: 0;
		background: var(--accent);
		color: var(--on-accent);
		cursor: pointer;
	}
	.ghost {
		background: none;
		color: var(--text);
		border: 1px solid var(--border);
	}
</style>
