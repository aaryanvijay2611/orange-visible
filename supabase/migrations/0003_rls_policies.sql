-- 0003_rls_policies.sql
-- Enables Row-Level Security on every table and defines access policies
-- matching SPEC.md Roles, Permissions, and Post rules.

alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_admins enable row level security;
alter table public.posts enable row level security;
alter table public.reports enable row level security;
alter table public.research_papers enable row level security;

-- PROFILES
-- Signed-in users can read profiles (to show author names, role badges, bios).
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() is not null);

-- Users can update their own editable profile fields (role changes are blocked
-- by WITH CHECK and prevent_self_role_change trigger).
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_role()
  );

-- Admins can update any other user's profile (including changing their role).
create policy "profiles_update_admin"
  on public.profiles
  for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- CLUBS
-- Signed-in users can read all clubs.
create policy "clubs_select_authenticated"
  on public.clubs
  for select
  to authenticated
  using (auth.uid() is not null);

-- Only admins can create, edit, or delete clubs.
create policy "clubs_insert_admin"
  on public.clubs
  for insert
  to authenticated
  with check (public.current_user_role() = 'admin');

create policy "clubs_update_admin"
  on public.clubs
  for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "clubs_delete_admin"
  on public.clubs
  for delete
  to authenticated
  using (public.current_user_role() = 'admin');

-- CLUB_ADMINS
-- Signed-in users can read club_admins (needed to display club admin badges/checks).
create policy "club_admins_select_authenticated"
  on public.club_admins
  for select
  to authenticated
  using (auth.uid() is not null);

-- Only admins can assign or remove club admins.
create policy "club_admins_insert_admin"
  on public.club_admins
  for insert
  to authenticated
  with check (public.current_user_role() = 'admin');

create policy "club_admins_update_admin"
  on public.club_admins
  for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "club_admins_delete_admin"
  on public.club_admins
  for delete
  to authenticated
  using (public.current_user_role() = 'admin');

-- POSTS
-- Signed-in users read live and retracted posts; hidden and removed posts are
-- visible only to their author and admins.
create policy "posts_select_visible"
  on public.posts
  for select
  to authenticated
  using (
    status in ('live', 'retracted')
    or author_id = auth.uid()
    or public.current_user_role() = 'admin'
  );

-- Signed-in users can create posts under their own author_id.
-- Posting as_club requires is_club_admin(club_id) from club_admins.
-- Setting is_official or is_pinned requires faculty or admin role.
create policy "posts_insert_authenticated"
  on public.posts
  for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and (
      as_club = false
      or (club_id is not null and public.is_club_admin(club_id))
    )
    and (
      (is_official = false and is_pinned = false)
      or public.current_user_role() in ('faculty', 'admin')
    )
  );

-- Only admins can update posts (moderation: hide, remove, restore, retract, pin).
-- Non-admins have no UPDATE policy because editing posts after publishing is out of scope.
create policy "posts_update_admin"
  on public.posts
  for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Authors can delete their own posts; admins can delete any post.
create policy "posts_delete_own_or_admin"
  on public.posts
  for delete
  to authenticated
  using (
    author_id = auth.uid()
    or public.current_user_role() = 'admin'
  );

-- REPORTS
-- Any signed-in user can create a report under their own reporter_id.
create policy "reports_insert_authenticated"
  on public.reports
  for insert
  to authenticated
  with check (reporter_id = auth.uid());

-- Only admins can read, update (resolve/dismiss), or delete reports.
create policy "reports_select_admin"
  on public.reports
  for select
  to authenticated
  using (public.current_user_role() = 'admin');

create policy "reports_update_admin"
  on public.reports
  for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reports_delete_admin"
  on public.reports
  for delete
  to authenticated
  using (public.current_user_role() = 'admin');

-- RESEARCH_PAPERS
-- Signed-in users can read all curated research papers.
create policy "research_papers_select_authenticated"
  on public.research_papers
  for select
  to authenticated
  using (auth.uid() is not null);

-- Only faculty and admins can add, update, or remove research papers.
create policy "research_papers_insert_faculty_or_admin"
  on public.research_papers
  for insert
  to authenticated
  with check (
    created_by = auth.uid()
    and public.current_user_role() in ('faculty', 'admin')
  );

create policy "research_papers_update_faculty_or_admin"
  on public.research_papers
  for update
  to authenticated
  using (public.current_user_role() in ('faculty', 'admin'))
  with check (public.current_user_role() in ('faculty', 'admin'));

create policy "research_papers_delete_faculty_or_admin"
  on public.research_papers
  for delete
  to authenticated
  using (public.current_user_role() in ('faculty', 'admin'));
