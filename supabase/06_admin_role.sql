-- RBGen — add platform 'admin' role
-- Run this in the Supabase SQL Editor AFTER 01–05.
--
-- Three-tier access model (for productising RBGen as a saleable app):
--   admin      → platform owner / developer (Steve). Full dashboard access,
--                sits above the purchaser. Reserved for product-level admin.
--   researcher → the purchaser who runs their genealogy business (e.g. Marcia).
--   client     → the purchaser's end customers (the portal).
--
-- Admins get researcher-level access to everything, so all existing RLS
-- policies (which call is_researcher()) apply to them unchanged — we simply
-- broaden that helper to also return true for admins.

-- ── widen the role check constraint to allow 'admin' ──────────────────────────
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('admin', 'researcher', 'client'));

-- ── is_researcher() now means "has researcher-level (staff) access" ───────────
-- Admin is a superset of researcher, so it returns true for both.
create or replace function public.is_researcher()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('researcher', 'admin')
  );
$$;

-- ── is_admin() — for any future admin-only (product-level) surfaces ───────────
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- To make yourself the admin: create your account (register or Supabase invite),
-- then in the SQL Editor run, with your email:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
