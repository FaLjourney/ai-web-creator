<script lang="ts">
	import { site } from '#lib/site.ts';
</script>

<!-- Neutral placeholder. Replace with the design derived from the subject
     material; do not decorate this layout into a theme. -->
<main id="main">
	<h1>{site.name}</h1>
	<p>{site.description}</p>
	<p><a href="/login">Masuk</a> · <a href="/dashboard">Dashboard</a> · <a href="/artikel">Artikel</a></p>
</main>

<style>
	main {
		max-width: var(--width-content);
		margin-inline: auto;
		padding: var(--space-section) 1.25rem;
	}
	h1 {
		font-family: var(--font-display);
		line-height: 1.1;
		margin: 0 0 1rem;
	}
	p {
		color: var(--muted);
		max-width: 42rem;
		margin: 0;
	}
</style>
