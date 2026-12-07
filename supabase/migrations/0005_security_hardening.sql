-- 0005_security_hardening.sql
-- Hardens post INSERT and report INSERT policies and forces server-side
-- created_at timestamps based on the adversarial security review.

-- 1. Force server-side created_at on posts and reports INSERT so clients cannot
-- backdate posts to bypass the 10-posts-per-hour rate limit or forge ordering.
create or replace function public.force_server_created_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.created_at := now();
  return new;
end;
$$;

create trigger posts_force_created_at
  before insert on public.posts
  for each row
  execute function public.force_server_created_at();

create trigger reports_force_created_at
  before insert on public.reports
  for each row
  execute function public.force_server_created_at();

-- 2. Harden posts INSERT policy:
-- - Enforce status = 'live' on insert (prevents inserting pre-retracted posts with body/image).
-- - Restrict category = 'official' to faculty and admin (prevents students from
--   appearing in the official category filter with is_official = false).
drop policy if exists "posts_insert_authenticated" on public.posts;

create policy "posts_insert_authenticated"
  on public.posts
  for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and status = 'live'
    and (
      as_club = false
      or (club_id is not null and public.is_club_admin(club_id))
    )
    and (
      (is_official = false and is_pinned = false and category <> 'official')
      or public.current_user_role() in ('faculty', 'admin')
    )
  );

-- 3. Harden reports INSERT policy:
-- - Allow reporting only live posts.
drop policy if exists "reports_insert_authenticated" on public.reports;

create policy "reports_insert_authenticated"
  on public.reports
  for insert
  to authenticated
  with check (
    reporter_id = auth.uid()
    and exists (
      select 1
      from public.posts p
      where p.id = post_id
        and p.status = 'live'
    )
  );
