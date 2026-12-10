-- Partner payout requests. Amounts are per currency in minor units, e.g. {"USD": 2480, "SEK": 9980}.
create table if not exists public.partner_payouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null,
  amounts jsonb not null,
  paypal text not null,
  status text not null default 'requested' check (status in ('requested', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists partner_payouts_user_idx on public.partner_payouts (user_id, created_at desc);
alter table public.partner_payouts enable row level security;
-- no policies: only the server (service role) reads or writes.
