-- Length limits and owner index. Separate file so databases that already
-- ran 0001 actually receive them.
create index if not exists notes_user_id_idx
	on public.notes (user_id, created_at desc);

alter table public.notes
	drop constraint if exists notes_title_check,
	add constraint notes_title_check check (char_length(title) <= 200),
	drop constraint if exists notes_body_check,
	add constraint notes_body_check check (char_length(body) <= 5000);
