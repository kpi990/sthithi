import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';

// Runs the real migration in a real Postgres, with the parts of Supabase it relies on.
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';
const db = new PGlite();
const as = async (role: string, id: string, sql: string) => { await db.exec(`set role ${role}; select set_config('test.uid', '${id}', false);`); try { return await db.query<any>(sql); } finally { await db.exec('reset role'); } };
const add = (u: string, id: string, data = `{"id":"${id}"}`) => `insert into public.vows (user_id, id, data) values ('${u}', '${id}', '${data}')`;
const page = (u: string, id = 'p') => `insert into public.entries (user_id, id, data) values ('${u}', '${id}', '{"id":"${id}"}')`;
beforeAll(async () => {
  await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated; alter default privileges in schema public grant all on tables to anon, authenticated;
    insert into auth.users values ('${A}'), ('${B}');`);
  for (const x of ['20261231000000_vows', '20261231000001_entries']) await db.exec(readFileSync(`supabase/migrations/${x}.sql`, 'utf8'));
  await as('authenticated', A, add(A, 'one'));
  await as('authenticated', B, add(B, 'one'));
  await as('authenticated', A, page(A)); await as('authenticated', B, page(B));
}, 30_000);

describe('the online copy', () => {
  it('shows people only their own vows', async () => {
    expect((await as('authenticated', A, 'select user_id from public.vows')).rows).toEqual([{ user_id: A }]);
    await expect(as('anon', '', 'select * from public.vows')).rejects.toThrow(/permission denied/);
  });
  it('stops anyone from writing, moving or deleting another person’s vows', async () => {
    await expect(as('authenticated', A, add(B, 'two'))).rejects.toThrow(/row-level security/);
    await expect(as('authenticated', A, `update public.vows set user_id = '${B}', id = 'x', data = '{"id":"x"}'`)).rejects.toThrow(/row-level security/);
    expect((await as('authenticated', A, `delete from public.vows where user_id = '${B}'`)).affectedRows).toBe(0);
  });
  it('refuses rows that are not vows, and too many of them', async () => {
    await expect(as('authenticated', A, add(A, 'two', '{"id":"other"}'))).rejects.toThrow(/check constraint/);
    await expect(as('authenticated', A, add(A, 'two', '[]'))).rejects.toThrow(/check constraint/);
    await expect(as('authenticated', A, `insert into public.vows (id, data) select 'n' || g, jsonb_build_object('id', 'n' || g) from generate_series(1, 500) g`)).rejects.toThrow(/Too many/);
    await as('authenticated', A, `${add(A, 'one')} on conflict (user_id, id) do update set data = excluded.data`);
  });
  it('guards the journal in the same way', async () => {
    expect((await as('authenticated', A, 'select user_id from public.entries')).rows).toEqual([{ user_id: A }]);
    await expect(as('anon', '', 'select * from public.entries')).rejects.toThrow(/permission denied/);
    await expect(as('authenticated', A, page(B, 'q'))).rejects.toThrow(/row-level security/);
    expect((await as('authenticated', A, `delete from public.entries where user_id = '${B}'`)).affectedRows).toBe(0);
    await expect(as('authenticated', A, `insert into public.entries (id, data) values ('z', '{"id":"other"}')`)).rejects.toThrow(/check constraint/);
  });
  it('deletes the caller’s account and vows, and nobody else’s', async () => {
    await expect(as('anon', A, 'select public.delete_account()')).rejects.toThrow(/permission denied/);
    await as('authenticated', A, 'select public.delete_account()');
    expect((await db.query('select user_id from public.vows')).rows).toEqual([{ user_id: B }]);
    expect((await db.query('select user_id from public.entries')).rows).toEqual([{ user_id: B }]);
    expect((await db.query('select id from auth.users')).rows).toEqual([{ id: B }]);
  });
});
