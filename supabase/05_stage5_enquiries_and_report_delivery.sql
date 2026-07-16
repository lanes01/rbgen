-- RBGen Stage 5 (public enquiry form) + minimal report delivery
-- Run this in the Supabase SQL Editor AFTER 01–04.
-- Adds: enquiries table (public lead intake) + final-report columns on commissions.

-- ── enquiries ─────────────────────────────────────────────────────────────────
-- Public lead capture. An enquiry is NOT yet a commission — there is no client
-- account at this point. The researcher reviews enquiries and converts the ones
-- worth taking on into full commissions (which is when the client account is made).
-- Rows are inserted server-side via the service-role key, so no public INSERT
-- policy is required (and none is granted — that keeps the table un-spammable
-- via the anon key).
create table public.enquiries (
  id                 uuid primary key default gen_random_uuid(),
  enquirer_name      text not null,
  email              text not null,
  phone              text,
  research_subject   text not null,                         -- who they want researched
  known_info         text,                                  -- what they already know
  preferred_package  text not null default 'not_sure'
                       check (preferred_package in ('3gen', '6gen', 'extended', 'not_sure')),
  is_gift            boolean not null default false,
  status             text not null default 'new'
                       check (status in ('new', 'contacted', 'converted', 'archived')),
  researcher_notes   text,
  created_at         timestamptz not null default now()
);

create index enquiries_status_created_idx on public.enquiries (status, created_at desc);

-- ── RLS: enquiries — researcher only ──────────────────────────────────────────
alter table public.enquiries enable row level security;

create policy "Researcher full access to enquiries"
  on public.enquiries for all
  using (public.is_researcher())
  with check (public.is_researcher());

-- ── commissions: minimal final-report delivery ───────────────────────────────
-- The finished report file lives in the report-exports storage bucket; these
-- columns record the delivered deliverable so the client portal can offer it.
alter table public.commissions add column final_report_path        text;
alter table public.commissions add column final_report_name        text;
alter table public.commissions add column final_report_uploaded_at timestamptz;
