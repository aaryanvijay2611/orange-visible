-- 0001_schema.sql
-- Core schema for ORANGE: tables, column types, defaults, foreign keys with
-- explicit ON DELETE behaviour, CHECK/UNIQUE constraints, and feed indexes.

-- 1. User profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role text not null default 'student'
    check (role in ('student', 'club_admin', 'faculty', 'admin')),
  bio text not null default '',
  interests text[] not null default '{}',
  avatar_url text,
  last_seen_official_at timestamptz not null default now(),
  rules_accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- 2. Campus clubs
create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  emoji text not null default '🍊',
  created_at timestamptz not null default now()
);

-- 3. Club administrators (many-to-many between clubs and profiles)
create table public.club_admins (
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (club_id, user_id)
);

-- 4. Posts (home feed, club pages, or both)
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  visibility text not null check (visibility in ('home', 'club', 'both')),
  as_club boolean not null default false,
  category text not null check (
    category in ('official', 'research', 'project', 'creative', 'campus', 'fun')
  ),
  title text not null check (char_length(title) between 1 and 90),
  body text not null check (char_length(body) <= 700),
  image_url text,
  link_url text,
  is_official boolean not null default false,
  is_pinned boolean not null default false,
  status text not null default 'live'
    check (status in ('live', 'hidden', 'removed', 'retracted')),
  created_at timestamptz not null default now(),

  -- visibility = 'home' requires club_id IS NULL; 'club' or 'both' requires club_id IS NOT NULL
  constraint posts_visibility_club_check check (
    (visibility = 'home' and club_id is null)
    or (visibility in ('club', 'both') and club_id is not null)
  ),

  -- Posting as a club requires a target club_id (club_admins membership is enforced in RLS)
  constraint posts_as_club_requires_club_check check (
    as_club = false or club_id is not null
  )
);

-- Feed and rate-limit indexes on posts
create index posts_home_feed_idx
  on public.posts (is_pinned desc, created_at desc);

create index posts_club_feed_idx
  on public.posts (club_id, is_pinned desc, created_at desc)
  where club_id is not null;

create index posts_author_created_idx
  on public.posts (author_id, created_at desc);

-- 5. Post reports (one report per user per post)
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(trim(reason)) between 1 and 500),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  unique (post_id, reporter_id)
);

-- 6. AI research hub papers
create table public.research_papers (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  authors text not null check (char_length(trim(authors)) > 0),
  year integer not null check (year between 1900 and 2100),
  category text not null check (char_length(trim(category)) > 0),
  summary text not null check (char_length(trim(summary)) > 0),
  link_url text not null check (char_length(trim(link_url)) > 0),
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index research_papers_category_created_idx
  on public.research_papers (category, created_at desc);
