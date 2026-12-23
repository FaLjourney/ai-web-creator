-- Example per-user table with row-level security.
-- Run in the Supabase SQL Editor, or via `supabase migration up --local`.
-- Never edit a migration that has already run; add a new numbered file.
create table if not exists public.notes (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references auth.users (id) on delete cascade,
	title text not null,
	body text not null default '',
	created_at timestamptz not null default now()
);

alter table public.notes enable row level security;

drop policy if exists "notes are private to their owner" on public.notes;

create policy "notes are private to their owner"
	on public.notes
	for all
	to authenticated
	using ((select auth.uid()) = user_id)
	with check ((select auth.uid()) = user_id);
