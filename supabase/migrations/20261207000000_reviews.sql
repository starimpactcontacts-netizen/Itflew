-- Verified-buyer product reviews. Only the server (service role) reads or writes.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product text not null check (length(product) <= 60),
  order_number text not null check (length(order_number) <= 80),
  email text not null check (length(email) <= 254),
  first_name text not null check (length(first_name) between 1 and 60),
  last_name text check (length(last_name) <= 60),
  rating smallint not null check (rating between 1 and 5),
  body text check (length(body) <= 4000),
  media jsonb not null default '[]'::jsonb,
  reward_code text,
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  unique (order_number, product)
);
create index if not exists reviews_product_idx on public.reviews (product, status, created_at desc);
alter table public.reviews enable row level security;
-- no policies: only the server (service role) reads or writes.

alter table public.orders add column if not exists review_requested_at timestamptz;

-- Public bucket for review photos and videos (uploads go through the server only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-media', 'review-media', true, 52428800, array['image/jpeg','image/png','image/webp','image/heic','image/heif','video/mp4','video/quicktime','video/webm'])
on conflict (id) do nothing;

-- Random per-order review link code (alternative to the signed token).
alter table public.orders add column if not exists review_token text;
