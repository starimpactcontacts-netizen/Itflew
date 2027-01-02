-- What an Eveholm checkout is for. Stripe only gets the row id (metadata.item_id) and a neutral SKU.
-- Rows are never changed: picking new options adds a row and points the payment at it.
create table if not exists public.eve_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  order_number text not null check (char_length(order_number) <= 20),
  model text not null check (char_length(model) <= 30),
  build text not null default '' check (char_length(build) <= 300)
);
alter table public.eve_items enable row level security; -- no policies: only the server (service role) reads/writes
revoke all on public.eve_items from anon, authenticated;
grant select, insert on public.eve_items to service_role;
