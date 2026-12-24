-- Ciel JLPT Dojo — cloud sync schema (Supabase / Postgres)
-- Paste this whole file into Supabase → SQL Editor → Run.
--
-- Privacy model (end-to-end encrypted):
--   * `data` is AES-GCM ciphertext made in the browser. The server never sees the
--     password, the encryption key, or the progress itself.
--   * Access is proven with a token derived from the password in the browser;
--     only SHA-256(token) is stored here.
--   * The table is closed to the public API (RLS on, no policies). Clients can only
--     call the three functions below. Wrong tokens are throttled per username.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.vaults (
  username     text primary key check (username ~ '^[a-z0-9_.-]{2,24}$'),
  salt         text not null check (length(salt) between 16 and 64),
  iter         int  not null check (iter between 100000 and 5000000),
  token_hash   bytea not null,
  data         text not null check (length(data) < 3000000),
  version      bigint not null default 1,
  updated_at   timestamptz not null default now(),
  fails        int not null default 0,
  locked_until timestamptz
);

-- Password help. `spare_key`: the account's encryption key, locked in the browser so that only the
-- admin key (kept off this server) opens it. `old_token_hash`: tells a device still using the previous
-- password that it changed. `temp_password`: an admin set the current password.
alter table public.vaults add column if not exists spare_key text check (length(spare_key) < 400);
alter table public.vaults add column if not exists old_token_hash bytea;
alter table public.vaults add column if not exists temp_password boolean not null default false;

alter table public.vaults enable row level security;
revoke all on table public.vaults from anon, authenticated;

-- Public: salt + iteration count for a username (needed to derive keys on a new device).
create or replace function public.vault_salt(p_user text)
returns json
language sql
security definer
set search_path = public, extensions
as $$
  select json_build_object('salt', salt, 'iter', iter) from public.vaults where username = lower(p_user);
$$;

-- Internal: check the token and apply throttling. Returns null when OK, else an error code.
create or replace function public.vault_check(v public.vaults, p_token text)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_token is null or p_token = '' then
    return 'auth';
  end if;
  if v.locked_until is not null and v.locked_until > now() then
    return 'locked';
  end if;
  if v.token_hash is distinct from extensions.digest(decode(p_token, 'base64'), 'sha256') then
    if v.old_token_hash = extensions.digest(decode(p_token, 'base64'), 'sha256') then
      return 'changed'; -- not counted as a wrong try, or an old device would lock the account
    end if;
    update public.vaults
       set fails = fails + 1,
           locked_until = case when fails + 1 >= 5
                               then now() + make_interval(secs => least(900, 30 * power(2, fails + 1 - 5)))
                               end
     where username = v.username;
    return 'auth';
  end if;
  if v.fails > 0 then
    update public.vaults set fails = 0, locked_until = null where username = v.username;
  end if;
  return null;
end;
$$;

-- Read your encrypted vault.
create or replace function public.vault_get(p_user text, p_token text)
returns json
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v public.vaults;
  err text;
begin
  select * into v from public.vaults where username = lower(p_user);
  if not found then
    return json_build_object('error', 'missing');
  end if;
  err := public.vault_check(v, p_token);
  if err is not null then
    return json_build_object('error', err);
  end if;
  return json_build_object('data', v.data, 'version', v.version, 'updated_at', v.updated_at,
    'spare', v.spare_key is not null, 'temp', v.temp_password);
end;
$$;

-- Create (claim a username) or update your vault. Optimistic concurrency via p_base_version:
-- if another device saved first, returns {error:'conflict', data, version} so the client can merge.
create or replace function public.vault_put(
  p_user text, p_token text, p_salt text, p_iter int, p_data text, p_base_version bigint
)
returns json
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v public.vaults;
  err text;
  new_version bigint;
begin
  if p_token is null or p_token = '' then
    return json_build_object('error', 'auth');
  end if;
  select * into v from public.vaults where username = lower(p_user) for update;
  if not found then
    insert into public.vaults (username, salt, iter, token_hash, data)
    values (lower(p_user), p_salt, p_iter, extensions.digest(decode(p_token, 'base64'), 'sha256'), p_data);
    return json_build_object('ok', true, 'version', 1);
  end if;
  err := public.vault_check(v, p_token);
  if err is not null then
    return json_build_object('error', err);
  end if;
  if v.version <> p_base_version then
    return json_build_object('error', 'conflict', 'data', v.data, 'version', v.version);
  end if;
  update public.vaults
     set data = p_data, version = version + 1, updated_at = now()
   where username = v.username
  returning version into new_version;
  return json_build_object('ok', true, 'version', new_version);
end;
$$;

-- Save or (with null) remove the spare key.
create or replace function public.vault_spare(p_user text, p_token text, p_spare text)
returns json
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v public.vaults;
  err text;
begin
  select * into v from public.vaults where username = lower(p_user) for update;
  if not found then
    return json_build_object('error', 'missing');
  end if;
  err := public.vault_check(v, p_token);
  if err is not null then
    return json_build_object('error', err);
  end if;
  update public.vaults set spare_key = p_spare where username = v.username;
  return json_build_object('ok', true);
end;
$$;

-- Change the password: swaps salt, token, data and spare key together, or not at all.
create or replace function public.vault_rekey(
  p_user text, p_token text, p_salt text, p_iter int, p_new_token text, p_data text, p_base_version bigint, p_spare text
)
returns json
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v public.vaults;
  err text;
begin
  if p_new_token is null or p_new_token = '' or p_new_token = p_token then
    return json_build_object('error', 'auth');
  end if;
  select * into v from public.vaults where username = lower(p_user) for update;
  if not found then
    return json_build_object('error', 'missing');
  end if;
  err := public.vault_check(v, p_token);
  if err is not null then
    return json_build_object('error', err);
  end if;
  if v.version <> p_base_version then
    return json_build_object('error', 'conflict');
  end if;
  update public.vaults
     set salt = p_salt, iter = p_iter, data = p_data, version = version + 1, updated_at = now(),
         old_token_hash = token_hash, token_hash = extensions.digest(decode(p_new_token, 'base64'), 'sha256'),
         spare_key = p_spare, temp_password = false
   where username = v.username;
  return json_build_object('ok', true, 'version', v.version + 1);
end;
$$;

revoke all on function public.vault_check(public.vaults, text) from public, anon, authenticated;
grant execute on function public.vault_salt(text) to anon;
grant execute on function public.vault_get(text, text) to anon;
grant execute on function public.vault_put(text, text, text, int, text, bigint) to anon;
grant execute on function public.vault_spare(text, text, text) to anon;
grant execute on function public.vault_rekey(text, text, text, int, text, text, bigint, text) to anon;
