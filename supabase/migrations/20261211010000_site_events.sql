-- First-party, cookieless visit counting: a random per-tab id, no IP, no personal data.
create table if not exists public.site_events (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  sid text not null check (char_length(sid) between 8 and 40),
  kind text not null check (kind in ('view','product','cart','checkout','order')),
  path text not null default '' check (char_length(path) <= 200),
  ref text check (char_length(ref) <= 100),
  country text check (char_length(country) <= 2),
  device text check (device in ('mobile','desktop'))
);
create index if not exists site_events_created_idx on public.site_events (created_at);
alter table public.site_events enable row level security; -- no policies: only the server (service role) reads/writes

-- Funnel for the admin page: unique visitors reaching each step since a time.
create or replace function public.site_funnel(p_since timestamptz)
returns table (visitors bigint, product bigint, cart bigint, checkout bigint, mobile bigint)
language sql stable security definer set search_path = public as $$
  select count(distinct sid),
         count(distinct sid) filter (where kind = 'product'),
         count(distinct sid) filter (where kind = 'cart'),
         count(distinct sid) filter (where kind = 'checkout'),
         count(distinct sid) filter (where device = 'mobile')
    from site_events where created_at >= p_since;
$$;
revoke all on function public.site_funnel(timestamptz) from public, anon, authenticated;

create or replace function public.site_top(p_since timestamptz, p_col text)
returns table (label text, visitors bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if p_col not in ('country','ref') then raise exception 'bad column'; end if;
  return query execute format(
    'select coalesce(%1$I, ''direct'')::text, count(distinct sid) from site_events where created_at >= $1 group by 1 order by 2 desc limit 6', p_col)
    using p_since;
end $$;
revoke all on function public.site_top(timestamptz, text) from public, anon, authenticated;
