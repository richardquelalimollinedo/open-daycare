-- Reusable trigger function that keeps updated_at in sync on every update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Root entity: a single daycare (guardería).
create table public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_daycares_updated_at
  before update on public.daycares
  for each row
  execute function public.set_updated_at();

-- Deny by default: policies will be added once auth/roles exist.
alter table public.daycares enable row level security;

-- Idempotent seed for the sample daycare referenced by later specs.
insert into public.daycares (id, name)
values ('00000000-0000-0000-0000-000000000001', 'Guardería Sala Soles')
on conflict (id) do nothing;
