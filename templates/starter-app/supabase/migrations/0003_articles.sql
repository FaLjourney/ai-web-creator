-- Built-in CMS: articles with draft/published state, public reading of
-- published rows only. Editors and their access come in 0004.
-- Local-first; no external CMS.
do $$ begin
	if to_regclass('public.articles') is not null
		and not exists (
			select 1 from pg_policies
			where schemaname = 'public' and tablename = 'articles'
				and policyname = 'public reads published articles'
		) then
		raise exception 'Tabel articles milik aplikasi lain sudah ada. Berhenti di sini dan pakai proyek Supabase sendiri.';
	end if;
end $$;

create table if not exists public.articles (
	id uuid primary key default gen_random_uuid(),
	slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	title text not null check (char_length(title) <= 200),
	excerpt text not null default '' check (char_length(excerpt) <= 500),
	body text not null default '' check (char_length(body) <= 50000),
	status text not null default 'draft' check (status in ('draft', 'published')),
	created_at timestamptz not null default now(),
	published_at timestamptz
);

create index if not exists articles_status_published_idx
	on public.articles (status, published_at desc);

alter table public.articles enable row level security;

drop policy if exists "public reads published articles" on public.articles;
create policy "public reads published articles"
	on public.articles
	for select
	to anon, authenticated
	using (status = 'published');
