-- Partner accounts: each partner signs in with Supabase Auth (password + optional authenticator app).
alter table public.affiliates add column if not exists user_id uuid unique references auth.users (id) on delete set null;
