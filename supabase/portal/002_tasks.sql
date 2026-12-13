-- ─────────────────────────────────────────────────────────────
-- Y Connector · Founders' portal · To-do list, timeline and comments
-- Run once in the Supabase SQL editor (after portal.sql).
-- Same security model: RLS on, no policies; the server checks membership.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.portal_tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 200),
  details      text not null default '',
  due_date     date,
  status       text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  assignees    uuid[] not null default '{}',
  created_by   uuid references public.portal_members (user_id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  updated_by   uuid references public.portal_members (user_id) on delete set null,
  completed_at timestamptz,
  completed_by uuid references public.portal_members (user_id) on delete set null
);

create table if not exists public.portal_task_comments (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references public.portal_tasks (id) on delete cascade,
  author_id  uuid references public.portal_members (user_id) on delete set null,
  body       text not null check (char_length(body) between 1 and 5000),
  kind       text not null default 'comment' check (kind in ('comment', 'completed', 'reopened')),
  created_at timestamptz not null default now()
);

create index if not exists portal_tasks_due_idx      on public.portal_tasks (status, due_date nulls last, created_at);
create index if not exists portal_task_comments_idx  on public.portal_task_comments (task_id, created_at);

alter table public.portal_tasks         enable row level security;
alter table public.portal_task_comments enable row level security;
