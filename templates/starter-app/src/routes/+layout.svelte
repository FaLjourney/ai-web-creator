<script lang="ts">
	import { onMount } from 'svelte';
	import '../app.css';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';

	const canonical = $derived(
		site.url.replace(/\/$/, '') +
			page.url.pathname +
			(page.url.pathname === '/artikel' && page.data.page > 1 ? `?page=${page.data.page}` : '')
	);
	const article = $derived(page.data.article);
	const title = $derived(page.error ? `${page.status} · Halaman galat` : (article?.title ?? page.data.title ?? site.name));
	const description = $derived(article?.excerpt || site.description);

	let { children } = $props();
	// hooks.server.ts puts a new value in this cookie when someone signs in or out, saves or deletes.
	const sesi = () => document.cookie.match(/(?:^|; )sesi=([^;]*)/)?.[1];
	let asal: string | undefined;
	const outdated = () => location.pathname.startsWith('/dashboard') && sesi() !== asal;
	const reload = () => {
		document.body.hidden = true;
		location.replace(location.pathname);
	};
	// Back in this tab or window after someone signed out, saved or deleted in another one.
	// Not while there is unsaved text, or a form is on its way (inert).
	// A hidden page was already reloading, until the visitor pressed Stop: start again.
	const refresh = () => {
		if (document.hidden || document.body.inert) return;
		if (document.body.hidden || (!unsaved.size && outdated())) reload();
	};
	let timer: ReturnType<typeof setTimeout> | undefined;
	let focused: HTMLElement | null = null;
	const unlock = () => {
		if (!document.body.inert) return;
		document.body.inert = false;
		// A locked page loses the focus: put it back for visitors who use the keyboard.
		focused?.focus({ preventScroll: true });
	};
	// The visitor pressed Stop: no answer will come. (Browsers without this event wait for the timer.)
	onMount(() => window.navigation?.addEventListener('navigateerror', unlock));
	// Forms on the private pages with text that is not saved yet.
	const unsaved = new Set<EventTarget | null | undefined>();
	// Text typed before this script was ready gave no input event: compare with what the server sent.
	// Now, not in afterNavigate: Svelte clears defaultValue when it takes over the page.
	// Without line breaks: an <input> leaves them out of a stored title.
	const flat = (text: string) => text.replace(/[\r\n]/g, '');
	const early = typeof document === 'undefined' ? [] :
		[...document.querySelectorAll<HTMLInputElement>('input, textarea')].filter((field) => flat(field.value) !== flat(field.defaultValue));
	beforeNavigate(({ type, cancel }) => {
		// leave + inert: a form is on its way, and its answer replaces this page.
		if (!unsaved.size || document.body.hidden || (type === 'leave' && document.body.inert)) return;
		if (type === 'leave' || !confirm('Ada tulisan yang belum disimpan. Tinggalkan halaman ini?')) cancel();
	});
	afterNavigate(({ type }) => {
		// Pressing Back stopped the reload of this hidden page: start again.
		if (document.body.hidden) return reload();
		unlock();
		asal = sesi();
		unsaved.clear();
		if (type === 'enter' && page.url.pathname.startsWith('/dashboard')) for (const { form } of early) unsaved.add(form);
		// A save that failed gives the text back: that form is still unsaved.
		const { title, body, id = '' } = page.form ?? {};
		if (title || body)
			unsaved.add([...document.forms].find((f) => f.elements.namedItem('title') && new FormData(f).get('id') === (id || null)));
	});
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content="{site.url}/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
	{#if page.status < 400}<link rel="canonical" href={canonical} />{/if}
</svelte:head>

<svelte:window
	oninput={(e) => {
		if (page.url.pathname.startsWith('/dashboard')) unsaved.add((e.target as HTMLInputElement).form);
	}}
	onsubmit={(e) => {
		if (e.defaultPrevented) return;
		if ([...unsaved].some((f) => f !== e.target) && !confirm('Tulisan di form lain belum disimpan dan akan hilang. Lanjutkan?'))
			return e.preventDefault();
		// Until the answer replaces this page, a second click would send twice and new text would be lost.
		// During an outage the answer takes up to 45 seconds, except when Supabase accepts a request and then stays silent.
		focused = document.activeElement as HTMLElement | null;
		document.body.inert = true;
		clearTimeout(timer);
		timer = setTimeout(unlock, 45_000);
	}}
	onfocus={refresh}
	onpageshow={(e) => {
		unlock();
		// The browser kept this page as it was: a typed password, the notes of the previous account,
		// or a note that is deleted since. Nothing changed: keep it, it may hold text that could not be saved.
		if (e.persisted && (location.pathname === '/login' || outdated())) reload();
	}}
/>

<svelte:document onvisibilitychange={refresh} />

<a class="skip" href="#main">Lewati ke konten</a>
{@render children()}

<style>
	.skip {
		position: absolute;
		left: -9999px;
		top: 0;
		background: var(--text);
		color: var(--bg);
		padding: 0.5rem 1rem;
		z-index: 10;
	}
	.skip:focus {
		left: 0;
	}
</style>
