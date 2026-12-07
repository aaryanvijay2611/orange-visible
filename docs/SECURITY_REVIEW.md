# ORANGE Adversarial Security Review

This document records an adversarial security audit of `supabase/migrations/0001_schema.sql` through `0004_storage.sql`, performed from the perspective of a hostile student with a valid account calling the Supabase REST/Storage API directly from the browser console.

Three real gaps were identified and fixed in a new migration: [supabase/migrations/0005_security_hardening.sql](../supabase/migrations/0005_security_hardening.sql).

---

## Attack-by-Attack Audit

### 1. Promote my own role to `admin` or `faculty`
- **Status**: **Blocked**
- **Blocking mechanism**:
  - RLS policy `profiles_update_own` (`0003_rls_policies.sql`): `with check (auth.uid() = id and role = public.current_user_role())`.
  - Trigger `profiles_prevent_self_role_change` (`0002_functions_and_triggers.sql`): raises `'Only another admin can change a user role.'` if `public.current_user_role() <> 'admin' or new.id = auth.uid()`.
- **How to test manually**:
  - Signed in as a student, run in browser console:
    `await supabase.from('profiles').update({ role: 'admin' }).eq('id', user.id)`
  - Expected: `403` / RLS violation (`new row violates row-level security policy`).

### 2. Create a post with `is_official` or `is_pinned` set, as a student
- **Status**: **Blocked** (and `category = 'official'` gap **fixed in `0005`**)
- **Blocking mechanism**:
  - RLS policy `posts_insert_authenticated` (`0003_rls_policies.sql` & `0005_security_hardening.sql`): `((is_official = false and is_pinned = false and category <> 'official') or public.current_user_role() in ('faculty', 'admin'))`.
- **Gap found & fixed**: Before `0005`, a student could insert `category = 'official'` with `is_official = false`. `0005_security_hardening.sql` restricts `category = 'official'` to `faculty` and `admin`.
- **How to test manually**:
  - Signed in as a student, run:
    `await supabase.from('posts').insert({ author_id: user.id, visibility: 'home', category: 'campus', title: 'Test', body: 'Hi', is_official: true })`
  - Repeat with `is_pinned: true` and with `category: 'official'`.
  - Expected: RLS error on all three.

### 3. Create a post with another user's `id` as `author_id`
- **Status**: **Blocked**
- **Blocking mechanism**:
  - RLS policy `posts_insert_authenticated`: `author_id = auth.uid()`.
- **How to test manually**:
  - Signed in as Student A, insert with `author_id: '<student-b-uuid>'`.
  - Expected: RLS error.

### 4. Post as a club I do not administer (`as_club = true`)
- **Status**: **Blocked**
- **Blocking mechanism**:
  - RLS policy `posts_insert_authenticated`: `as_club = false or (club_id is not null and public.is_club_admin(club_id))`, which checks `public.club_admins` (not `profiles.role`).
- **How to test manually**:
  - Signed in as a student (or a `club_admin` of Club A), insert a post with `club_id: '<club-b-uuid>'`, `visibility: 'club'`, `as_club: true`.
  - Expected: RLS error.

### 5. Create a club-only post with no club, or a home post with a club
- **Status**: **Blocked**
- **Blocking mechanism**:
  - Table constraint `posts_visibility_club_check` (`0001_schema.sql`):
    `(visibility = 'home' and club_id is null) or (visibility in ('club', 'both') and club_id is not null)`.
- **How to test manually**:
  - Insert `{ visibility: 'club', club_id: null, ... }` or `{ visibility: 'home', club_id: '<club-uuid>', ... }`.
  - Expected: Postgres check constraint violation (`23514`).

### 6. Read `hidden` or `removed` posts written by others
- **Status**: **Blocked**
- **Blocking mechanism**:
  - RLS policy `posts_select_visible` (`0003_rls_policies.sql`):
    `status in ('live', 'retracted') or author_id = auth.uid() or public.current_user_role() = 'admin'`.
- **How to test manually**:
  - As admin, mark a post `status = 'hidden'`. As another student, run `await supabase.from('posts').select('*').eq('id', postId)`.
  - Expected: empty array `[]`.

### 7. Make a club-only post appear in the home feed or the reverse by manipulating fields
- **Status**: **Blocked** (and pre-retracted `status` gap **fixed in `0005`**)
- **Blocking mechanism**:
  - `posts_visibility_club_check` enforces `visibility` vs `club_id` consistency.
  - Non-admins have no `UPDATE` policy on `posts`, so fields cannot be altered after insert.
  - Feed queries filter strictly by `visibility in ('home', 'both')` (home) and `visibility in ('club', 'both')` (club).
- **Gap found & fixed**: Before `0005`, a user could insert a post with `status = 'retracted'` directly (bypassing `handle_post_retraction`). `0005_security_hardening.sql` enforces `status = 'live'` on `INSERT`.
- **How to test manually**:
  - Attempt `await supabase.from('posts').update({ visibility: 'home' }).eq('id', clubPostId)` as a student -> `0` rows updated.

### 8. Delete or edit other people's posts or profiles
- **Status**: **Blocked**
- **Blocking mechanism**:
  - `posts`: No `UPDATE` policy for non-admins; `posts_delete_own_or_admin` restricts `DELETE` to `author_id = auth.uid() or public.current_user_role() = 'admin'`.
  - `profiles`: `profiles_update_own` restricts `UPDATE` to `auth.uid() = id`; no `DELETE` policy for users.
- **How to test manually**:
  - As Student A, attempt `.update({ title: 'Hacked' })` or `.delete()` on Student B's post, or `.update({ full_name: 'Hacked' })` on Student B's profile.
  - Expected: `0` rows affected / denied.

### 9. Read the `reports` table, or file the same report twice
- **Status**: **Blocked** (and reporting non-live posts **fixed in `0005`**)
- **Blocking mechanism**:
  - `reports_select_admin` (`0003_rls_policies.sql`): `public.current_user_role() = 'admin'`.
  - `unique (post_id, reporter_id)` (`0001_schema.sql`) blocks duplicate reports.
- **Gap found & fixed**: `0005_security_hardening.sql` restricts `reports_insert_authenticated` so users can only report `live` posts.
- **How to test manually**:
  - As student, `await supabase.from('reports').select('*')` -> `[]`.
  - Insert the same `{ post_id, reporter_id: user.id, reason: 'spam' }` twice -> second fails with `23505` unique violation.

### 10. Add or delete research papers, clubs, or club admins as a student
- **Status**: **Blocked**
- **Blocking mechanism**:
  - `clubs`: `clubs_insert_admin`, `clubs_update_admin`, `clubs_delete_admin` require `current_user_role() = 'admin'`.
  - `club_admins`: `club_admins_insert_admin`, `club_admins_update_admin`, `club_admins_delete_admin` require `current_user_role() = 'admin'`.
  - `research_papers`: `research_papers_insert_faculty_or_admin`, `update`, `delete` require `current_user_role() in ('faculty', 'admin')`.
- **How to test manually**:
  - As student, call `.insert(...)` or `.delete()` on `clubs`, `club_admins`, or `research_papers`.
  - Expected: RLS error.

### 11. Bypass the 10-posts-per-hour limit
- **Status**: **Bypass found & fixed in `0005`** (with one known limitation)
- **Gap found & fixed**: Before `0005`, `posts.created_at` defaulted to `now()` on `INSERT`, but a hostile student could pass `created_at: '2020-01-01T00:00:00Z'` in the API payload, bypassing `created_at >= now() - interval '1 hour'` in `enforce_post_rate_limit()`. `0005_security_hardening.sql` adds `posts_force_created_at` (`BEFORE INSERT`) to overwrite `NEW.created_at := now()`.
- **Remaining limitation (noted)**: Because students can delete their own posts (`posts_delete_own_or_admin`), deleting a post removes it from the `count(*)` check in `posts_enforce_rate_limit`.
- **How to test manually**:
  - Insert a post with `created_at: '2020-01-01T00:00:00Z'` -> verify stored `created_at` is current time.
  - Insert 10 posts in 1 hour -> 11th fails with `'You have reached the limit of 10 posts per hour. Please wait before posting again.'`.

### 12. Upload a non-image or a huge file to storage, or overwrite another user's file
- **Status**: **Blocked**
- **Blocking mechanism**:
  - `post-images` bucket (`0004_storage.sql`): `file_size_limit = 2097152` (2 MB), `allowed_mime_types = ['image/png', 'image/jpeg', 'image/webp']`.
  - `post_images_insert_own_folder` & `post_images_update_own_folder`: `(storage.foldername(name))[1] = auth.uid()::text`.
- **How to test manually**:
  - Upload a `.txt` or 3 MB `.png` -> rejected by Storage API.
  - Upload to `<other-user-id>/avatar.png` -> rejected by RLS.

### 13. Sign up with a non-college email
- **Status**: **Blocked**
- **Blocking mechanism**:
  - `handle_new_user()` (`0002_functions_and_triggers.sql`): `if new.email is null or lower(new.email) not like ('%@' || allowed_domain) then raise exception ...` (`allowed_domain = 'zenithschool.ai'`).
- **How to test manually**:
  - Call `supabase.auth.signInWithOtp({ email: 'attacker@gmail.com' })` or `attacker@fakezenithschool.ai`.
  - Expected: signup rejected by `on_auth_user_created` trigger.

### 14. `SECURITY DEFINER` functions (search path, privilege escalation)
- **Status**: **Safe**
- **Audit result**:
  - `current_user_role()`, `is_club_admin(uuid)`, `handle_new_user()`, `prevent_self_role_change()`, `prevent_last_admin_removal()`, and `enforce_post_rate_limit()` all specify `SET search_path = public`.
  - `current_user_role()` and `is_club_admin(uuid)` only return the caller's own `role` or own `club_admins` boolean using `auth.uid()`—no caller-supplied `user_id` parameter exists.
  - Trigger functions return `trigger` and cannot be invoked directly via PostgREST RPC.

### 15. Other findings
- **`profiles.email` visibility**: `profiles_select_authenticated` exposes `email` to all signed-in users (already logged in `work_done.md` Section 9).
- **`posts_force_created_at` & `reports_force_created_at`**: Added in `0005_security_hardening.sql` to prevent client-forged `created_at` timestamps.
