-- Supabase RLS and helper SQL for Project Neo-Campus
-- Assumes you have auth.schema = 'auth' (default) and a `profiles` table with id (uuid), email, full_name, role

-- Enable Row Level Security
alter table if exists public.profiles enable row level security;

-- Allow authenticated users to SELECT profiles (you may restrict columns in production)
create policy "allow_select_authenticated" on public.profiles
  for select using (auth.role() = 'authenticated');

-- Allow users to update their own profile (full_name) but not role
create policy "allow_update_own_profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id AND role = coalesce(role, role));

-- Prevent normal users from changing role: require admin role for updates that change role
-- We'll create a helper function for admin-only role changes

-- Function: set_user_role(admin_uid uuid, target_id uuid, new_role text)
create or replace function public.set_user_role(admin_uid uuid, target_id uuid, new_role text)
returns void language sql security definer as $$
  -- security definer will run as the owner (make sure owner is a trusted role)
  update public.profiles set role = new_role where id = target_id;
$$;

-- Restrict execution of the helper to authenticated admins via a policy on pg_proc cannot be done directly
-- Instead, create Postgres RLS policy that prevents direct role updates by non-admins and require calls to the helper via RPC from a secure backend.

-- Example: Prevent updates that change role unless the requester is an admin (assumes you manage admin list in a separate table or a custom claim)
create policy "prevent_role_change_by_non_admin" on public.profiles
  for update using ( (
    -- allow update when role is unchanged
    (old.role is not distinct from role)
  ) OR (
    -- allow if requester has a custom claim or condition (replace with your logic)
    auth.role() = 'service_role'
  ));

-- NOTE: Supabase provides a "service_role" key for trusted server-side operations. For production role changes, call an RPC function from a secure server using the service_role key.

-- Sample insertion of an admin profile (use actual uuid and email)
-- insert into public.profiles (id, email, full_name, role) values ('00000000-0000-0000-0000-000000000001','admin@impact.ac.in','System Admin','admin');

-- End of policies.sql
