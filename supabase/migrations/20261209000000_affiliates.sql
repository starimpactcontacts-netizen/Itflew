-- Affiliate program: anyone can join, earns 20% of each referred order. Only the server (service role) reads or writes.
create table if not exists public.affiliates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{3,20}$'),
  name text not null check (length(name) between 1 and 80),
  email text not null unique check (length(email) <= 254),
  payout text not null check (length(payout) <= 254),
  handle text check (length(handle) <= 120),
  token text not null unique check (length(token) >= 20),
  status text not null default 'active' check (status in ('active', 'paused')),
  created_at timestamptz not null default now()
);
alter table public.affiliates enable row level security;
-- no policies: only the server (service role) reads or writes.

alter table public.orders add column if not exists affiliate_code text;
alter table public.orders add column if not exists affiliate_commission integer; -- minor units of orders.currency
create index if not exists orders_affiliate_idx on public.orders (affiliate_code) where affiliate_code is not null;
