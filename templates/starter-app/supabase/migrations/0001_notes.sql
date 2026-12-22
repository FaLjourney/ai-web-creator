-- Example per-user table with row-level security.
-- Run in the Supabase SQL Editor, or via `supabase db push` locally.
create table if not exists public.notes (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references auth.users (id) on delete cascade,
	title text not null,
	body text not null default '',
	created_at timestamptz not null default now()
);

create index if not exists notes_user_id_idx on public.notes (user_id);

alter table public.notes enable row level security;

create policy "notes are private to their owner"
	on public.notes
	for all
	to authenticated
	using (auth.uid() = user_id)
	with check (auth.uid() = user_id);
