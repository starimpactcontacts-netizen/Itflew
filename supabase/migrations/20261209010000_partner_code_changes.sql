-- Partners pick their own code and can change it once every 10 days.
alter table public.affiliates add column if not exists code_changed_at timestamptz;
