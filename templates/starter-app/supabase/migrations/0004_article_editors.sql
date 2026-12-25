-- Namespace the CMS objects so installing into a shared Supabase project
-- cannot overwrite another app's profiles table or is_admin() function.
-- Runs after 0003 on fresh installs and upgrades v5 databases in place.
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
	if to_regclass('public.profiles') is not null then
		insert into public.article_editors (id, role)
		select id, role from public.profiles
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
