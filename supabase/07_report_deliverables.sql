-- RBGen — multiple report deliverables per commission
-- Run this in the Supabase SQL Editor AFTER 01–06.
--
-- Replaces the single final_report_* columns on commissions with a
-- report_deliverables table, so the researcher can deliver several files
-- (written report, tree chart, GEDCOM, etc.) and the client downloads them all
-- from the portal. Files still live in the report-exports storage bucket.

create table public.report_deliverables (
  id            uuid primary key default gen_random_uuid(),
  commission_id uuid not null references public.commissions(id) on delete cascade,
  file_path     text not null,                       -- path within report-exports bucket
  file_name     text not null,
  uploaded_by   uuid references public.profiles(id),
  uploaded_at   timestamptz not null default now()
);

create index report_deliverables_commission_idx
  on public.report_deliverables (commission_id, uploaded_at desc);

-- ── RLS ───────────────────────────────────────────────────────────────────────
alter table public.report_deliverables enable row level security;

create policy "Researcher full access to report_deliverables"
  on public.report_deliverables for all
  using (public.is_researcher())
  with check (public.is_researcher());

create policy "Clients view own report_deliverables"
  on public.report_deliverables for select
  using (
    exists (
      select 1 from public.commissions c
      where c.id = report_deliverables.commission_id and c.client_id = auth.uid()
    )
  );

-- ── migrate any existing single report into the new table ─────────────────────
insert into public.report_deliverables (commission_id, file_path, file_name, uploaded_at)
select id, final_report_path, coalesce(final_report_name, 'Report'),
       coalesce(final_report_uploaded_at, now())
from public.commissions
where final_report_path is not null;

-- ── drop the now-unused single-report columns ─────────────────────────────────
alter table public.commissions drop column if exists final_report_path;
alter table public.commissions drop column if exists final_report_name;
alter table public.commissions drop column if exists final_report_uploaded_at;
