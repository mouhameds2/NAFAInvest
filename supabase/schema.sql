-- Supabase CLI copy of the table definitions.
-- Full production schema with RLS policies: ../supabase-schema.sql.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  country text,
  investor_level text,
  risk_profile text,
  subscription_plan text not null default 'free',
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null,
  status text not null,
  start_date timestamptz not null default now(),
  end_date timestamptz,
  payment_provider text not null default 'stripe',
  created_at timestamptz not null default now()
);

create table if not exists public.investor_diagnostics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  starting_amount text not null,
  monthly_amount text,
  horizon text not null,
  knowledge_level text not null,
  risk_tolerance text not null,
  objective text not null,
  country text,
  preferred_products text[] not null default '{}',
  islamic_portfolio boolean not null default false,
  result_profile text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  risk_level text not null,
  horizon text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_portfolio_lines (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.user_portfolios(id) on delete cascade,
  product_name text not null,
  product_type text,
  market text,
  allocation_percent numeric,
  amount numeric,
  status text,
  comment text
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.circle_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'Invité',
  member_since timestamptz not null default now(),
  country text,
  specialty text,
  bio text,
  visibility text not null default 'private',
  created_at timestamptz not null default now()
);

create table if not exists public.circle_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date timestamptz not null,
  location text not null,
  seats integer,
  format text,
  required_access text not null default 'Membre Elite',
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.circle_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.circle_events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table if not exists public.circle_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  topic text,
  access_level text not null default 'Membre Elite',
  created_at timestamptz not null default now()
);

create table if not exists public.circle_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.circle_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- RLS policies are maintained in ../supabase-schema.sql to keep this CLI copy concise.
