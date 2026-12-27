-- Namespace the CMS objects: article_editors and is_article_admin().
-- Runs after 0003 on fresh installs and upgrades v5 databases in place.
-- Use a Supabase project of its own for this app.
--
-- Promote the first admin by hand after registering: the SQL is in
-- README.md, "First admin".
do $$ begin
	if not exists (
		select 1 from pg_policies
		where schemaname = 'public' and tablename = 'articles'
			and policyname = 'public reads published articles'
	) then
		raise exception 'Migrasi 0003 belum berhasil. Selesaikan dulu galatnya, lalu jalankan 0004 lagi.';
	end if;
end $$;

create table if not exists public.article_editors (
	id uuid primary key references auth.users (id) on delete cascade,
	role text not null default 'author' check (role in ('admin', 'author'))
);

alter table public.article_editors enable row level security;

drop policy if exists "users read own profile" on public.article_editors;
create policy "users read own profile"
	on public.article_editors
	for select
	to authenticated
	using ((select auth.uid()) = id);

-- Carry editors over from the v5 profiles table when it exists.
do $$
begin
	-- Copy once, known roles only: re-running must not resurrect editors
	-- who were removed, and a foreign profiles table must not break this.
	-- Only in v5 databases does the policy below still use is_admin().
	if to_regclass('public.profiles') is not null
		and exists (
			select 1 from pg_policies
			where schemaname = 'public' and tablename = 'articles'
				and policyname = 'admins manage articles' and qual like '%is_admin()%'
		)
		and not exists (select 1 from public.article_editors)
		and not exists (
			select 1 from pg_attribute
			where attrelid = to_regclass('public.profiles') and attnum > 0
				and not attisdropped and attname not in ('id', 'role')
		) then
		insert into public.article_editors (id, role)
		select id, role from public.profiles
		where role in ('admin', 'author')
		on conflict (id) do nothing;
	end if;
end $$;

create or replace function public.is_article_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
	select exists (
		select 1 from public.article_editors
		where id = (select auth.uid()) and role = 'admin'
	);
$$;

revoke execute on function public.is_article_admin() from public, anon;
grant execute on function public.is_article_admin() to authenticated;

drop policy if exists "admins manage articles" on public.articles;
create policy "admins manage articles"
	on public.articles
	for all
	to authenticated
	using ((select public.is_article_admin()))
	with check ((select public.is_article_admin()));

-- The v5 public.profiles table and public.is_admin() function are left in
-- place on purpose: another app may own them. Drop them by hand only when
-- this app created them and nothing else uses them.
