create extension if not exists pgcrypto;

create type public.app_role as enum ('customer', 'runner', 'admin');
create type public.request_status as enum (
  'pending_review',
  'approved',
  'assigned',
  'accepted',
  'on_the_way_to_pickup',
  'picked_up',
  'on_the_way_to_customer',
  'delivered',
  'completed',
  'cancelled',
  'rejected',
  'issue_reported'
);
create type public.risk_level as enum ('low', 'medium', 'high');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  role public.app_role not null default 'customer',
  postcode text,
  created_at timestamptz not null default now()
);

create table public.errand_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  tracking_code text not null unique,
  customer_name text not null,
  customer_phone text,
  request_type text not null,
  pickup_location text not null,
  dropoff_location text not null,
  postcode text not null,
  item_list text not null,
  preferred_time_window text not null,
  customer_notes text,
  status public.request_status not null default 'pending_review',
  risk_level public.risk_level not null default 'low',
  admin_notes text,
  runner_id uuid references public.profiles(id) on delete set null,
  runner_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.errand_requests(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text,
  event_type text not null,
  event_note text,
  created_at timestamptz not null default now()
);

create table public.banned_items (
  id uuid primary key default gen_random_uuid(),
  item_name text not null unique,
  category text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table public.runner_availability (
  id uuid primary key default gen_random_uuid(),
  runner_id uuid not null references public.profiles(id) on delete cascade,
  postcode text not null,
  available_from timestamptz not null,
  available_until timestamptz not null,
  active boolean not null default true
);

create index errand_requests_customer_idx on public.errand_requests (customer_id);
create index errand_requests_runner_idx on public.errand_requests (runner_id);
create index errand_requests_status_idx on public.errand_requests (status);
create index errand_requests_tracking_code_idx on public.errand_requests (tracking_code);
create index request_events_request_idx on public.request_events (request_id);
create index runner_availability_runner_idx on public.runner_availability (runner_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_errand_requests_updated_at
before update on public.errand_requests
for each row
execute function public.set_updated_at();

create or replace function public.current_user_role()
returns public.app_role
language sql
stable
as $$
  select role
  from public.profiles
  where id = auth.uid()
$$;

alter table public.profiles enable row level security;
alter table public.errand_requests enable row level security;
alter table public.request_events enable row level security;
alter table public.runner_availability enable row level security;
alter table public.banned_items enable row level security;

create policy "profiles read self or admin"
on public.profiles
for select
using (id = auth.uid() or public.current_user_role() = 'admin');

create policy "profiles update self or admin"
on public.profiles
for update
using (id = auth.uid() or public.current_user_role() = 'admin');

create policy "profiles insert self"
on public.profiles
for insert
with check (id = auth.uid());

create policy "customers create requests"
on public.errand_requests
for insert
with check (customer_id = auth.uid());

create policy "customers or assigned runner or admin read requests"
on public.errand_requests
for select
using (
  customer_id = auth.uid()
  or runner_id = auth.uid()
  or public.current_user_role() = 'admin'
);

create policy "admin updates requests"
on public.errand_requests
for update
using (public.current_user_role() = 'admin');

create policy "runner updates assigned requests"
on public.errand_requests
for update
using (runner_id = auth.uid())
with check (runner_id = auth.uid());

create policy "related actors read request events"
on public.request_events
for select
using (
  exists (
    select 1
    from public.errand_requests er
    where er.id = request_id
      and (
        er.customer_id = auth.uid()
        or er.runner_id = auth.uid()
        or public.current_user_role() = 'admin'
      )
  )
);

create policy "related actors insert request events"
on public.request_events
for insert
with check (
  actor_id = auth.uid()
  and exists (
    select 1
    from public.errand_requests er
    where er.id = request_id
      and (
        er.customer_id = auth.uid()
        or er.runner_id = auth.uid()
        or public.current_user_role() = 'admin'
      )
  )
);

create policy "admins manage availability"
on public.runner_availability
for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

create policy "runners read own availability"
on public.runner_availability
for select
using (runner_id = auth.uid() or public.current_user_role() = 'admin');

create policy "all authenticated users read banned items"
on public.banned_items
for select
using (auth.uid() is not null);

insert into public.banned_items (item_name, category, reason) values
  ('alcohol', 'age_restricted', 'Age-restricted item'),
  ('tobacco', 'age_restricted', 'Age-restricted item'),
  ('vapes', 'age_restricted', 'Age-restricted item'),
  ('knives', 'restricted', 'Restricted sharp item'),
  ('prescription medication', 'medical', 'Not supported by the platform'),
  ('cash handling', 'operational', 'Cash exchange is disabled in v1');
