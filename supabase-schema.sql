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

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and subscription_plan = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.investor_diagnostics enable row level security;
alter table public.user_portfolios enable row level security;
alter table public.user_portfolio_lines enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles
for select
using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
on public.profiles
for update
using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

drop policy if exists "subscriptions_select_own_or_admin" on public.subscriptions;
create policy "subscriptions_select_own_or_admin"
on public.subscriptions
for select
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "subscriptions_insert_admin" on public.subscriptions;
create policy "subscriptions_insert_admin"
on public.subscriptions
for insert
with check (public.is_admin());

drop policy if exists "subscriptions_update_admin" on public.subscriptions;
create policy "subscriptions_update_admin"
on public.subscriptions
for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "diagnostics_crud_own_or_admin" on public.investor_diagnostics;
create policy "diagnostics_crud_own_or_admin"
on public.investor_diagnostics
for all
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "portfolios_crud_own_or_admin" on public.user_portfolios;
create policy "portfolios_crud_own_or_admin"
on public.user_portfolios
for all
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "portfolio_lines_crud_owner_or_admin" on public.user_portfolio_lines;
create policy "portfolio_lines_crud_owner_or_admin"
on public.user_portfolio_lines
for all
using (
  public.is_admin()
  or exists (
    select 1
    from public.user_portfolios
    where user_portfolios.id = user_portfolio_lines.portfolio_id
      and user_portfolios.user_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1
    from public.user_portfolios
    where user_portfolios.id = user_portfolio_lines.portfolio_id
      and user_portfolios.user_id = auth.uid()
  )
);

drop policy if exists "ai_conversations_crud_own_or_admin" on public.ai_conversations;
create policy "ai_conversations_crud_own_or_admin"
on public.ai_conversations
for all
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "ai_messages_crud_owner_or_admin" on public.ai_messages;
create policy "ai_messages_crud_owner_or_admin"
on public.ai_messages
for all
using (
  public.is_admin()
  or exists (
    select 1
    from public.ai_conversations
    where ai_conversations.id = ai_messages.conversation_id
      and ai_conversations.user_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1
    from public.ai_conversations
    where ai_conversations.id = ai_messages.conversation_id
      and ai_conversations.user_id = auth.uid()
  )
);
