-- The journal: one row per finished practice. The same rules as vows.
create table public.entries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (length(id) between 1 and 40),
  data jsonb not null check (jsonb_typeof(data) = 'object' and data ->> 'id' = id and pg_column_size(data) < 200000),
  primary key (user_id, id)
);
alter table public.entries enable row level security;
revoke all on public.entries from anon, authenticated;
grant select, insert, update, delete on public.entries to authenticated;
create policy "own entries" on public.entries for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- About five entries a day for ten years.
create function public.limit_entries() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.entries where user_id = new.user_id) >= 20000
    and not exists (select 1 from public.entries where user_id = new.user_id and id = new.id) then
    raise exception 'Too many entries';
  end if;
  return new;
end $$;
revoke execute on function public.limit_entries() from public, anon, authenticated;
create trigger limit_entries before insert on public.entries for each row execute function public.limit_entries();
