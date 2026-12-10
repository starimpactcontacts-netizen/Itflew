alter table public.orders
  add column if not exists shipping_method text not null default 'standard' check (shipping_method in ('standard', 'express')),
  add column if not exists shipping_amount integer;
