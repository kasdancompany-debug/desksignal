-- SignalDesk Supabase schema
-- Run in the Supabase SQL editor or via `supabase db push`

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('owner', 'admin', 'manager', 'viewer');

create type public.lead_tier as enum ('cold', 'warm', 'hot', 'buy_now');

create type public.event_type as enum (
  'page_view',
  'vin_view',
  'finance_click',
  'trade_click',
  'payment_click',
  'form_start',
  'form_submit',
  'click_to_call',
  'return_visit',
  'inventory_search',
  'model_compare'
);

create type public.crm_push_status as enum ('pending', 'success', 'failed');

-- ---------------------------------------------------------------------------
-- Helper: updated_at trigger
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Dealerships
-- ---------------------------------------------------------------------------

create table public.dealerships (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text,
  timezone text not null default 'America/Chicago',
  notification_email text,
  hot_lead_threshold int not null default 75 check (hot_lead_threshold between 0 and 100),
  warm_lead_threshold int not null default 45 check (warm_lead_threshold between 0 and 100),
  pixel_id text unique not null default ('sd_px_' || encode(gen_random_bytes(6), 'hex')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dealerships_lead_thresholds_check
    check (warm_lead_threshold < hot_lead_threshold)
);

create trigger dealerships_set_updated_at
  before update on public.dealerships
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Users (linked to auth.users)
-- ---------------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  role public.user_role not null default 'viewer',
  email text not null,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index users_dealership_id_idx on public.users (dealership_id);
create unique index users_email_idx on public.users (email);

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Tracked sites
-- ---------------------------------------------------------------------------

create table public.tracked_sites (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  name text not null,
  domain text not null,
  pixel_id text unique not null default ('sd_px_' || encode(gen_random_bytes(6), 'hex')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tracked_sites_dealership_id_idx on public.tracked_sites (dealership_id);
create unique index tracked_sites_dealership_domain_idx
  on public.tracked_sites (dealership_id, domain);

create trigger tracked_sites_set_updated_at
  before update on public.tracked_sites
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Visitors
-- ---------------------------------------------------------------------------

create table public.visitors (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  visitor_key text not null,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  visit_count int not null default 1,
  source text,
  device text,
  location text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index visitors_dealership_id_idx on public.visitors (dealership_id);
create unique index visitors_dealership_visitor_key_idx
  on public.visitors (dealership_id, visitor_key);
create index visitors_last_seen_at_idx on public.visitors (last_seen_at desc);

create trigger visitors_set_updated_at
  before update on public.visitors
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Sessions
-- ---------------------------------------------------------------------------

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  visitor_id uuid not null references public.visitors (id) on delete cascade,
  tracked_site_id uuid references public.tracked_sites (id) on delete set null,
  started_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  page_views int not null default 0,
  vehicles_viewed int not null default 0,
  is_return_visitor boolean not null default false,
  source text,
  device text,
  location text,
  referrer text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sessions_dealership_id_idx on public.sessions (dealership_id);
create index sessions_visitor_id_idx on public.sessions (visitor_id);
create index sessions_started_at_idx on public.sessions (started_at desc);
create index sessions_last_active_at_idx on public.sessions (last_active_at desc);

create trigger sessions_set_updated_at
  before update on public.sessions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Vehicles
-- ---------------------------------------------------------------------------

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  vin text not null,
  year int,
  make text,
  model text,
  trim text,
  stock_number text,
  price numeric(12, 2),
  views int not null default 0,
  unique_visitors int not null default 0,
  form_starts int not null default 0,
  click_to_calls int not null default 0,
  last_viewed_at timestamptz,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index vehicles_dealership_id_idx on public.vehicles (dealership_id);
create unique index vehicles_dealership_vin_idx on public.vehicles (dealership_id, vin);
create index vehicles_vin_idx on public.vehicles (vin);
create index vehicles_last_viewed_at_idx on public.vehicles (last_viewed_at desc nulls last);

create trigger vehicles_set_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------

create table public.events (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  visitor_id uuid not null references public.visitors (id) on delete cascade,
  session_id uuid not null references public.sessions (id) on delete cascade,
  event_type public.event_type not null,
  url text,
  referrer text,
  vin text,
  make text,
  model text,
  year int,
  price numeric(12, 2),
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index events_dealership_id_idx on public.events (dealership_id);
create index events_visitor_id_idx on public.events (visitor_id);
create index events_session_id_idx on public.events (session_id);
create index events_vin_idx on public.events (vin) where vin is not null;
create index events_event_type_idx on public.events (event_type);
create index events_created_at_idx on public.events (created_at desc);
create index events_dealership_created_at_idx
  on public.events (dealership_id, created_at desc);
create index events_dealership_event_type_idx
  on public.events (dealership_id, event_type);

-- ---------------------------------------------------------------------------
-- Lead scores
-- ---------------------------------------------------------------------------

create table public.lead_scores (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  visitor_id uuid not null references public.visitors (id) on delete cascade,
  session_id uuid references public.sessions (id) on delete set null,
  score int not null default 0 check (score between 0 and 100),
  tier public.lead_tier not null default 'cold',
  factors jsonb not null default '{}',
  computed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index lead_scores_dealership_id_idx on public.lead_scores (dealership_id);
create index lead_scores_visitor_id_idx on public.lead_scores (visitor_id);
create index lead_scores_session_id_idx on public.lead_scores (session_id);
create index lead_scores_tier_idx on public.lead_scores (tier);
create index lead_scores_computed_at_idx on public.lead_scores (computed_at desc);
create index lead_scores_dealership_tier_idx
  on public.lead_scores (dealership_id, tier);

-- ---------------------------------------------------------------------------
-- Alerts
-- ---------------------------------------------------------------------------

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  visitor_id uuid not null references public.visitors (id) on delete cascade,
  session_id uuid references public.sessions (id) on delete set null,
  event_id uuid references public.events (id) on delete set null,
  event_type public.event_type not null,
  title text not null,
  description text,
  vin text,
  make text,
  model text,
  year int,
  score int not null default 0 check (score between 0 and 100),
  tier public.lead_tier not null default 'cold',
  acknowledged boolean not null default false,
  acknowledged_at timestamptz,
  acknowledged_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index alerts_dealership_id_idx on public.alerts (dealership_id);
create index alerts_visitor_id_idx on public.alerts (visitor_id);
create index alerts_event_type_idx on public.alerts (event_type);
create index alerts_created_at_idx on public.alerts (created_at desc);
create index alerts_dealership_acknowledged_idx
  on public.alerts (dealership_id, acknowledged, created_at desc);
create index alerts_dealership_tier_idx
  on public.alerts (dealership_id, tier);

-- ---------------------------------------------------------------------------
-- CRM push logs
-- ---------------------------------------------------------------------------

create table public.crm_push_logs (
  id uuid primary key default gen_random_uuid(),
  dealership_id uuid not null references public.dealerships (id) on delete cascade,
  alert_id uuid references public.alerts (id) on delete set null,
  visitor_id uuid references public.visitors (id) on delete set null,
  crm_system text not null,
  status public.crm_push_status not null default 'pending',
  payload jsonb not null default '{}',
  response jsonb not null default '{}',
  error_message text,
  created_at timestamptz not null default now()
);

create index crm_push_logs_dealership_id_idx on public.crm_push_logs (dealership_id);
create index crm_push_logs_alert_id_idx on public.crm_push_logs (alert_id);
create index crm_push_logs_visitor_id_idx on public.crm_push_logs (visitor_id);
create index crm_push_logs_status_idx on public.crm_push_logs (status);
create index crm_push_logs_created_at_idx on public.crm_push_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- RLS helper
-- ---------------------------------------------------------------------------

create or replace function public.user_dealership_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select dealership_id
  from public.users
  where id = auth.uid()
  limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.dealerships enable row level security;
alter table public.users enable row level security;
alter table public.tracked_sites enable row level security;
alter table public.visitors enable row level security;
alter table public.sessions enable row level security;
alter table public.events enable row level security;
alter table public.vehicles enable row level security;
alter table public.lead_scores enable row level security;
alter table public.alerts enable row level security;
alter table public.crm_push_logs enable row level security;

-- Dealerships
create policy "Users can view their dealership"
  on public.dealerships for select
  using (id = public.user_dealership_id());

create policy "Owners and admins can update their dealership"
  on public.dealerships for update
  using (
    id = public.user_dealership_id()
    and exists (
      select 1 from public.users
      where id = auth.uid()
        and role in ('owner', 'admin')
    )
  );

-- Users
create policy "Users can view colleagues in their dealership"
  on public.users for select
  using (dealership_id = public.user_dealership_id());

create policy "Users can view their own profile"
  on public.users for select
  using (id = auth.uid());

create policy "Users can update their own profile"
  on public.users for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Tracked sites
create policy "Users can view tracked sites for their dealership"
  on public.tracked_sites for select
  using (dealership_id = public.user_dealership_id());

create policy "Admins can manage tracked sites"
  on public.tracked_sites for all
  using (
    dealership_id = public.user_dealership_id()
    and exists (
      select 1 from public.users
      where id = auth.uid()
        and role in ('owner', 'admin')
    )
  )
  with check (dealership_id = public.user_dealership_id());

-- Visitors
create policy "Users can view visitors for their dealership"
  on public.visitors for select
  using (dealership_id = public.user_dealership_id());

-- Sessions
create policy "Users can view sessions for their dealership"
  on public.sessions for select
  using (dealership_id = public.user_dealership_id());

-- Events
create policy "Users can view events for their dealership"
  on public.events for select
  using (dealership_id = public.user_dealership_id());

-- Vehicles
create policy "Users can view vehicles for their dealership"
  on public.vehicles for select
  using (dealership_id = public.user_dealership_id());

create policy "Managers can manage vehicles"
  on public.vehicles for all
  using (
    dealership_id = public.user_dealership_id()
    and exists (
      select 1 from public.users
      where id = auth.uid()
        and role in ('owner', 'admin', 'manager')
    )
  )
  with check (dealership_id = public.user_dealership_id());

-- Lead scores
create policy "Users can view lead scores for their dealership"
  on public.lead_scores for select
  using (dealership_id = public.user_dealership_id());

-- Alerts
create policy "Users can view alerts for their dealership"
  on public.alerts for select
  using (dealership_id = public.user_dealership_id());

create policy "Users can acknowledge alerts for their dealership"
  on public.alerts for update
  using (dealership_id = public.user_dealership_id())
  with check (dealership_id = public.user_dealership_id());

-- CRM push logs
create policy "Users can view CRM push logs for their dealership"
  on public.crm_push_logs for select
  using (dealership_id = public.user_dealership_id());

-- ---------------------------------------------------------------------------
-- Notes
-- ---------------------------------------------------------------------------
-- Pixel/API ingestion should use the Supabase service role from a server-side
-- route or Edge Function. Do not expose service role keys to the browser.
--
-- On signup, create a row in public.users linking auth.users.id to a dealership.
-- Example trigger (optional, run separately):
--
-- create or replace function public.handle_new_user()
-- returns trigger language plpgsql security definer set search_path = public as $$
-- begin
--   insert into public.users (id, dealership_id, email, role)
--   values (new.id, (new.raw_user_meta_data->>'dealership_id')::uuid, new.email, 'viewer');
--   return new;
-- end;
-- $$;
--
-- create trigger on_auth_user_created
--   after insert on auth.users
--   for each row execute function public.handle_new_user();
