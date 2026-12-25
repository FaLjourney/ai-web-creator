-- Built-in CMS: articles with draft/published state, admin-only writing,
-- public reading of published rows only. Local-first; no external CMS.
do $$ begin
	if to_regclass('public.articles') is null
		and (to_regclass('public.profiles') is not null
			or to_regprocedure('public.is_admin()') is not null) then
		raise exception 'profiles atau is_admin() milik aplikasi lain sudah ada. Pakai proyek Supabase sendiri.';
	end if;
end $$;

create table if not exists public.profiles (
	id uuid primary key references auth.users (id) on delete cascade,
	role text not null default 'author' check (role in ('admin', 'author'))
);

alter table public.profiles enable row level security;

drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile"
	on public.profiles
	for select
	to authenticated
	using ((select auth.uid()) = id);

-- Promote the first admin by hand after registering, e.g.:
-- insert into public.profiles (id, role)
-- select id, 'admin' from auth.users where email = 'you@example.com'
-- on conflict (id) do update set role = 'admin';

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
	select exists (
		select 1 from public.profiles
		where id = (select auth.uid()) and role = 'admin'
	);
$$;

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

drop policy if exists "admins manage articles" on public.articles;
create policy "admins manage articles"
	on public.articles
	for all
	to authenticated
	using (public.is_admin())
	with check (public.is_admin());
