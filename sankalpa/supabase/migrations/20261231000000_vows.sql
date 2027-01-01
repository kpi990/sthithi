-- One row per vow. Row level security lets each signed-in person reach only their own rows.
create table public.vows (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (length(id) between 1 and 40),
  data jsonb not null check (jsonb_typeof(data) = 'object' and data ->> 'id' = id and pg_column_size(data) < 200000),
  primary key (user_id, id)
);
alter table public.vows enable row level security;
revoke all on public.vows from anon, authenticated;
grant select, insert, update, delete on public.vows to authenticated;
create policy "own vows" on public.vows for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Stops one account from filling the database.
create function public.limit_vows() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.vows where user_id = new.user_id) >= 500
    and not exists (select 1 from public.vows where user_id = new.user_id and id = new.id) then
    raise exception 'Too many vows';
  end if;
  return new;
end $$;
revoke execute on function public.limit_vows() from public, anon, authenticated;
create trigger limit_vows before insert on public.vows for each row execute function public.limit_vows();

-- Deletes the caller's own account. Their vows go with it.
create function public.delete_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
