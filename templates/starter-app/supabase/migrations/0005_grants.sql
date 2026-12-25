-- Table privileges. RLS decides which rows; grants decide whether the
-- table can be touched at all. Newer Supabase projects no longer grant
-- these automatically, so state them explicitly.
grant select, insert, delete on public.notes to authenticated;
grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
grant select on public.article_editors to authenticated;
