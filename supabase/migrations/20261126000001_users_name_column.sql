-- The existing users table predates the app's `name` column.
-- Add it without replacing the table or its existing user data.
alter table public.users
  add column if not exists name text;

update public.users as u
set name = coalesce(
  nullif(btrim(to_jsonb(u) ->> 'name'), ''),
  nullif(btrim(to_jsonb(u) ->> 'full_name'), ''),
  nullif(btrim(to_jsonb(u) ->> 'display_name'), ''),
  nullif(btrim(u.email), ''),
  'Customer'
)
where u.name is null or btrim(u.name) = '';

alter table public.users alter column name set default 'Customer';
alter table public.users alter column name set not null;
