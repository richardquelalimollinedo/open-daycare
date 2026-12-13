-- Application user roles and account states.
create type public.user_role as enum ('staff', 'parent', 'admin');
create type public.user_status as enum ('pending', 'active');

-- Profile of an authenticated user. A user belongs to one daycare and a
-- daycare groups many users.
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  daycare_id uuid references public.daycares (id),
  role public.user_role not null,
  status public.user_status not null default 'active',
  full_name text not null,
  avatar_url text,
  notify_on_post boolean not null default true,
  daily_summary_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Backs the "users of my daycare" lookup used by the app shell.
create index users_daycare_id_idx on public.users (daycare_id);

create trigger set_users_updated_at
  before update on public.users
  for each row
  execute function public.set_updated_at();

-- Deny by default: role-based policies will be added in the auth spec.
alter table public.users enable row level security;

-- Creates the public profile for every new auth user. Signups must send
-- daycare_id, role and full_name in raw_user_meta_data: there are no silent
-- defaults, a malformed signup fails loudly instead of creating a bad profile.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta_daycare_id text;
  meta_role text;
  meta_full_name text;
begin
  meta_daycare_id := new.raw_user_meta_data ->> 'daycare_id';
  meta_role := new.raw_user_meta_data ->> 'role';
  meta_full_name := new.raw_user_meta_data ->> 'full_name';

  if meta_daycare_id is null or meta_role is null or meta_full_name is null then
    raise exception 'auth user % is missing required metadata (daycare_id, role, full_name)', new.id
      using errcode = '22023';
  end if;

  if meta_role not in ('staff', 'parent', 'admin') then
    raise exception 'auth user % has an invalid role: %', new.id, meta_role
      using errcode = '22023';
  end if;

  insert into public.users (id, daycare_id, role, status, full_name)
  values (
    new.id,
    meta_daycare_id::uuid,
    meta_role::public.user_role,
    'active',
    meta_full_name
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Idempotent demo staff member. The auth row is only created when the email is
-- still unknown; the trigger above then creates the matching public profile and
-- the insert below only acts as a safety net.
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
select
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-0000-0000-0000000000f1',
  'authenticated',
  'authenticated',
  'richardquelali@gmail.com',
  extensions.crypt('123456789', extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"daycare_id":"00000000-0000-0000-0000-000000000001","role":"staff","full_name":"Richard Quelali"}'::jsonb,
  now(),
  now()
where not exists (
  select 1 from auth.users where email = 'richardquelali@gmail.com'
);

insert into auth.identities (
  id,
  user_id,
  provider_id,
  provider,
  identity_data,
  last_sign_in_at,
  created_at,
  updated_at
)
select
  '00000000-0000-0000-0000-0000000000f2',
  '00000000-0000-0000-0000-0000000000f1',
  'richardquelali@gmail.com',
  'email',
  '{"sub":"00000000-0000-0000-0000-0000000000f1","email":"richardquelali@gmail.com","email_verified":true}'::jsonb,
  now(),
  now(),
  now()
where exists (
  select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000f1'
)
on conflict (provider_id, provider) do nothing;

insert into public.users (id, daycare_id, role, status, full_name)
select
  '00000000-0000-0000-0000-0000000000f1',
  '00000000-0000-0000-0000-000000000001',
  'staff',
  'active',
  'Richard Quelali'
where exists (
  select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000f1'
)
on conflict (id) do nothing;
