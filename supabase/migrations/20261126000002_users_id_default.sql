-- Existing users.id is UUID but was created without an automatic default.
alter table public.users
  alter column id set default gen_random_uuid();
