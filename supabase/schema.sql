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

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.investor_diagnostics enable row level security;
alter table public.user_portfolios enable row level security;
alter table public.user_portfolio_lines enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
