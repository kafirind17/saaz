-- Run once in Supabase Dashboard → SQL Editor for project bhxklsiwpjrrlfapufpa.
-- Saaz reads/writes the public Total Hits counter via PostgREST using the anon/publishable key.

create table if not exists public.saaz_stats (
  id integer primary key,
  hits bigint not null default 0
);

insert into public.saaz_stats (id, hits)
values (1, 447)
on conflict (id) do update set hits = greatest(public.saaz_stats.hits, 447);

alter table public.saaz_stats enable row level security;

drop policy if exists "saaz_stats public read" on public.saaz_stats;
create policy "saaz_stats public read"
  on public.saaz_stats for select
  to anon, authenticated
  using (true);

drop policy if exists "saaz_stats public insert" on public.saaz_stats;
create policy "saaz_stats public insert"
  on public.saaz_stats for insert
  to anon, authenticated
  with check (id = 1);

drop policy if exists "saaz_stats public update" on public.saaz_stats;
create policy "saaz_stats public update"
  on public.saaz_stats for update
  to anon, authenticated
  using (id = 1)
  with check (id = 1);
