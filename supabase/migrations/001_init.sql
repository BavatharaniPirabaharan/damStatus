create extension if not exists pgcrypto;

create type public.dam_status as enum ('normal', 'caution', 'critical');
create type public.user_role as enum ('admin', 'super_admin');

create table public.districts (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role public.user_role not null default 'admin',
  district_id uuid references public.districts (id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.dams (
  id uuid primary key default gen_random_uuid(),
  district_id uuid not null references public.districts (id) on delete restrict,
  name text not null,
  description text,
  image_url text,
  fsl_ft numeric,
  hfl_ft numeric,
  btl_ft numeric,
  capacity_at_fsl_mcm numeric,
  manual_status public.dam_status,
  manual_status_note text,
  manual_status_set_at timestamptz,
  manual_status_set_by uuid references public.profiles (id) on delete set null,
  status public.dam_status not null default 'normal',
  status_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (district_id, name)
);

create table public.gates (
  id uuid primary key default gen_random_uuid(),
  dam_id uuid not null references public.dams (id) on delete cascade,
  label text not null,
  sort_order int not null default 0,
  is_open boolean not null default false,
  opening_ft numeric,
  updated_at timestamptz not null default now(),
  unique (dam_id, label)
);

create table public.readings (
  id uuid primary key default gen_random_uuid(),
  dam_id uuid not null references public.dams (id) on delete cascade,
  recorded_at timestamptz not null,
  water_level_ft numeric,
  storage_mcm numeric,
  capacity_pct numeric,
  inflow numeric,
  outflow numeric,
  gates_open int not null default 0,
  open_gate_labels text[] not null default '{}',
  status public.dam_status,
  source text not null default 'manual' check (source in ('manual', 'excel')),
  note text,
  entered_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (dam_id, recorded_at)
);

create index readings_dam_time_idx on public.readings (dam_id, recorded_at desc);

create view public.latest_readings with (security_invoker = true) as
select distinct on (dam_id) *
from public.readings
order by dam_id, recorded_at desc;

create table public.status_rules (
  id uuid primary key default gen_random_uuid(),
  dam_id uuid not null references public.dams (id) on delete cascade,
  status public.dam_status not null check (status <> 'normal'),
  metric text not null check (metric in ('water_level_ft', 'capacity_pct', 'storage_mcm', 'inflow', 'outflow', 'gates_open')),
  operator text not null check (operator in ('lt', 'gte')),
  value numeric not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.status_events (
  id uuid primary key default gen_random_uuid(),
  dam_id uuid not null references public.dams (id) on delete cascade,
  from_status public.dam_status,
  to_status public.dam_status not null,
  reason text not null check (reason in ('manual', 'rule', 'reading', 'auto')),
  changed_by uuid references public.profiles (id) on delete set null,
  emails_sent int not null default 0,
  created_at timestamptz not null default now()
);

create index status_events_dam_time_idx on public.status_events (dam_id, created_at desc);

create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  language text not null default 'en' check (language in ('en', 'ta', 'si')),
  district_ids uuid[] not null default '{}',
  token uuid not null unique default gen_random_uuid(),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.districts enable row level security;
alter table public.profiles enable row level security;
alter table public.dams enable row level security;
alter table public.gates enable row level security;
alter table public.readings enable row level security;
alter table public.status_rules enable row level security;
alter table public.status_events enable row level security;
alter table public.subscribers enable row level security;

create policy "public read districts" on public.districts for select using (true);
create policy "public read dams" on public.dams for select using (true);
create policy "public read gates" on public.gates for select using (true);
create policy "public read readings" on public.readings for select using (true);
create policy "public read status events" on public.status_events for select using (true);
create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid());

insert into public.districts (name, sort_order) values
  ('Jaffna', 1),
  ('Kilinochchi', 2),
  ('Mullaitivu', 3),
  ('Vavuniya', 4),
  ('Mannar', 5);

insert into storage.buckets (id, name, public)
values ('dam-images', 'dam-images', true)
on conflict (id) do nothing;
