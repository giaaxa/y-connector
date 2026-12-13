-- Prototyping / training team interests, short background & skills answers,
-- the Tech Ambassador opt-in, and teammates' emails for people joining as a team.
alter table public.applications
  add column if not exists prototype_teams       text[]  not null default '{}',
  add column if not exists prototype_teams_other text    not null default '' check (char_length(prototype_teams_other) <= 100),
  add column if not exists background            text    not null default '' check (char_length(background) <= 100),
  add column if not exists existing_skills       text    not null default '' check (char_length(existing_skills) <= 100),
  add column if not exists tech_ambassador       boolean not null default false,
  add column if not exists team_emails           text[]  not null default '{}';
