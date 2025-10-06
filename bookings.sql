-- Bookings table for Project Neo-Campus
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  facility text not null,
  start_ts timestamptz not null,
  end_ts timestamptz not null,
  created_by uuid,
  created_by_email text,
  status text default 'pending',
  metadata jsonb,
  inserted_at timestamptz default now()
);

create index if not exists idx_bookings_times on public.bookings (facility, start_ts, end_ts);

-- Example insertion
-- insert into public.bookings (facility, start_ts, end_ts, created_by_email) values ('Main Hall', '2025-10-10T10:00:00Z', '2025-10-10T12:00:00Z', 'user@impact.ac.in');

-- Note: Apply RLS policies similar to profiles.sql to restrict who can insert/update/delete bookings.
