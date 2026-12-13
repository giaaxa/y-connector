-- 16–18 year olds at (or just leaving) school or college, and the membership
-- type (annual / lifetime) chosen on the application.
alter type student_status add value if not exists 'school';

alter table public.applications
  add column if not exists preferred_plan text not null default 'annual'
    check (preferred_plan in ('annual', 'lifetime'));
