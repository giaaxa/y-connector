-- ─────────────────────────────────────────────────────────────
-- Y Connector · Founders' portal
-- Run once in the Supabase SQL editor of the portal project.
--
-- Security model: Row Level Security is ON with NO policies, so the
-- public anon key can read or write nothing. All reads and writes go
-- through the Next.js server, which checks the signed-in user is listed
-- in portal_members before using the service-role key.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.portal_members (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null unique,
  full_name  text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.portal_updates (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.portal_members (user_id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table if not exists public.portal_notes (
  id           uuid primary key default gen_random_uuid(),
  author_id    uuid not null references public.portal_members (user_id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 200),
  meeting_date date not null default current_date,
  attendees    text not null default '',
  body         text not null default '',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  updated_by   uuid references public.portal_members (user_id) on delete set null
);

create table if not exists public.portal_documents (
  id           uuid primary key default gen_random_uuid(),
  uploader_id  uuid not null references public.portal_members (user_id) on delete cascade,
  name         text not null,
  description  text not null default '',
  storage_path text not null unique,
  size_bytes   bigint not null default 0,
  mime_type    text not null default 'application/octet-stream',
  created_at   timestamptz not null default now()
);

create index if not exists portal_updates_created_idx   on public.portal_updates (created_at desc);
create index if not exists portal_notes_date_idx        on public.portal_notes (meeting_date desc, created_at desc);
create index if not exists portal_documents_created_idx on public.portal_documents (created_at desc);

alter table public.portal_members   enable row level security;
alter table public.portal_updates   enable row level security;
alter table public.portal_notes     enable row level security;
alter table public.portal_documents enable row level security;

-- Private bucket for documents (50 MB per file, the Supabase free-plan maximum).
insert into storage.buckets (id, name, public, file_size_limit)
values ('portal-documents', 'portal-documents', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;
