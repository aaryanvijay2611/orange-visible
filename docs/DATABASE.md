# ORANGE Database Documentation

This document explains every table, function, trigger, row-level security (RLS) policy, and storage rule in ORANGE, why each exists, and how to test permissions manually across roles.

---

## Migration Run Order (Supabase SQL Editor)

Run the files in **exact** order in your Supabase project's **SQL Editor**:

1. `supabase/migrations/0001_schema.sql` — Tables, constraints, foreign keys, and indexes.
2. `supabase/migrations/0002_functions_and_triggers.sql` — Role helpers, domain-gated signup trigger, rate limit, retraction, and last-admin protection.
3. `supabase/migrations/0003_rls_policies.sql` — Enables RLS on all 6 tables and creates role-based policies.
4. `supabase/migrations/0004_storage.sql` — Creates the `post-images` bucket and folder-scoped storage policies.
5. *(Development only — optional)* `supabase/seed.sql` — Inserts two sample clubs (`Coding & AI Club`, `Photography & Design Club`). **Do not run in production.**

---

## Tables

### 1. `public.profiles`
- **Purpose**: Stores each verified user's campus profile, role, onboarding state, Theme & Appearance preferences, and official notification watermark (`last_seen_official_at`).
- **Columns**:
  - Identity & role: `id` (PK, FK -> `auth.users.id` `ON DELETE CASCADE`), `email`, `role` (`student | club_admin | faculty | admin`, default `student`).
  - Profile details: `full_name`, `bio`, `interests` (`text[]`), `avatar_url` (optional Supabase Storage URL constrained to `avatars/<id>/...`).
  - Appearance (`0010_theme_preferences.sql`): `theme_mode` (`dark | light`, default `dark`), `dark_theme_id` (slug `^[a-z0-9-]+$`, default `emerald-glass`), `light_theme_id` (slug `^[a-z0-9-]+$`, default `warm-cream`).
  - Timestamps: `last_seen_official_at` (used for the Official notification bell badge), `rules_accepted_at` (set during onboarding), `created_at`.
- **Why**: Keeps app-specific user data and roles separate from Supabase's internal `auth.users` table while staying 1:1 linked via `ON DELETE CASCADE`.

### 2. `public.clubs`
- **Purpose**: Lists campus clubs that have dedicated pages and can have club administrators.
- **Columns**: `id` (PK), `name`, `slug` (unique), `description`, `emoji`, `created_at`.
- **Why**: Gives clubs a stable URL slug and display metadata without hardcoding clubs in the app.

### 3. `public.club_admins`
- **Purpose**: Maps which users administer which clubs.
- **Columns**: `club_id` (FK -> `clubs.id` `ON DELETE CASCADE`), `user_id` (FK -> `profiles.id` `ON DELETE CASCADE`), `created_at`. Composite primary key `(club_id, user_id)`.
- **Why**: Enforces per-club administration rights independently of `profiles.role` so a club admin can post `as_club = true` **only** for clubs they actually administer.

### 4. `public.posts`
- **Purpose**: Stores all home feed and club posts, including official announcements and retracted notices.
- **Columns**:
  - Ownership & destination: `id` (PK), `author_id` (FK -> `profiles.id` `ON DELETE CASCADE`), `club_id` (nullable FK -> `clubs.id` `ON DELETE SET NULL`), `visibility` (`home | club | both`), `as_club` (boolean).
  - Content: `category` (`official | research | project | creative | campus | fun`), `title` (1–90 chars), `body` (0–700 chars), `image_url`, `link_url`.
  - Signals & moderation: `is_official`, `is_pinned`, `status` (`live | hidden | removed | retracted`), `created_at`.
- **Constraints & Indexes**:
  - `posts_visibility_club_check`: Enforces `club_id IS NULL` when `visibility = 'home'`, and `club_id IS NOT NULL` when `visibility IN ('club', 'both')`.
  - `posts_as_club_requires_club_check`: Prevents `as_club = true` without a `club_id`.
  - `posts_home_feed_idx`: `(is_pinned DESC, created_at DESC)` for fast pinned-first, newest-first home feed pagination.
  - `posts_club_feed_idx`: `(club_id, is_pinned DESC, created_at DESC) WHERE club_id IS NOT NULL` for fast club page feeds.
  - `posts_author_created_idx`: `(author_id, created_at DESC)` for profile pages and hourly rate-limit checks.

### 5. `public.reports`
- **Purpose**: Tracks user-submitted moderation reports on posts.
- **Columns**: `id` (PK), `post_id` (FK -> `posts.id` `ON DELETE CASCADE`), `reporter_id` (FK -> `profiles.id` `ON DELETE CASCADE`), `reason` (1–500 trimmed chars), `status` (`open | resolved`), `created_at`.
- **Unique rule**: `unique (post_id, reporter_id)` ensures a user can report each post at most once.

### 6. `public.research_papers`
- **Purpose**: Curated list of papers in the AI research hub.
- **Columns**: `id` (PK), `title`, `authors`, `year` (1900–2100), `category`, `summary`, `link_url`, `created_by` (FK -> `profiles.id` `ON DELETE RESTRICT`), `created_at`.
- **Index**: `research_papers_category_created_idx` on `(category, created_at DESC)` for category filtering.

### 7. `public.post_likes` & `public.posts.like_count` (`0008_post_likes.sql`)
- **Purpose**: Tracks unique likes per `(post_id, user_id)` and maintains an atomic `like_count` on `public.posts`.
- **Columns (`post_likes`)**: `post_id` (FK -> `posts.id` `ON DELETE CASCADE`), `user_id` (FK -> `profiles.id` `ON DELETE CASCADE`), `created_at` (server-forced via `force_server_created_at()`). Composite primary key `(post_id, user_id)` prevents duplicate likes at the database level.
- **Triggers & Functions**:
  - `sync_post_like_count()` (`AFTER INSERT OR DELETE` on `post_likes`): Atomically increments/decrements `posts.like_count` (`SECURITY DEFINER`).
  - `protect_post_like_count()` (`BEFORE INSERT OR UPDATE` on `posts`): Forces `like_count = 0` on insert and blocks direct edits to `like_count`.
  - `viewer_has_liked(public.posts)`: `STABLE`, `SECURITY INVOKER` computed column returning whether `auth.uid()` liked the post.
  - `like_post(uuid)` / `unlike_post(uuid)`: `SECURITY INVOKER` idempotent RPCs using `auth.uid()` and `ON CONFLICT (post_id, user_id) DO NOTHING` / scoped `DELETE`.
- **RLS Policies (`post_likes`)**:
  - `post_likes_select_visible`: Signed-in users can read likes only for posts they are permitted to view.
  - `post_likes_insert_authenticated`: Signed-in users can insert likes only for `user_id = auth.uid()` on `status = 'live'` posts.
  - `post_likes_delete_own`: Signed-in users can delete only their own likes (`user_id = auth.uid()`). No `UPDATE` policy exists.

---

## Functions & Triggers (`0002_functions_and_triggers.sql`)

| Object | Purpose | Why it exists |
| --- | --- | --- |
| `public.current_user_role()` | Returns `profiles.role` for `auth.uid()` (`SECURITY DEFINER`, fixed `search_path = public`). | Lets RLS policies check the caller's role without triggering infinite recursion on `profiles`. |
| `public.is_club_admin(uuid)` | Checks `club_admins` for `(target_club_id, auth.uid())` (`SECURITY DEFINER`, fixed `search_path = public`). | Ensures `as_club` posting is verified against `club_admins`, never `profiles.role`. |
| `handle_new_user()` + `on_auth_user_created` | Validates `lower(email) LIKE '%@zenithschool.ai'` and inserts `profiles` row on `auth.users` insert. | Enforces single-source-of-truth college email domain gating at signup in the database. |
| `prevent_self_role_change()` + `profiles_prevent_self_role_change` | Allows SQL Editor (`auth.uid() IS NULL`); otherwise blocks role changes unless another `admin` performs them, and blocks non-admins from editing `id`, `email`, `created_at`. | Prevents privilege escalation and accidental self-demotion by admins. |
| `prevent_last_admin_removal()` + `profiles_prevent_last_admin_removal` | Blocks `UPDATE` or `DELETE` if it would leave zero `admin` rows in `profiles`. | Guarantees the platform can never lock itself out of admin access. |
| `enforce_post_rate_limit()` + `posts_enforce_rate_limit` | Limits `student` and `club_admin` to 10 posts/hour; exempts `faculty` and `admin`. | Prevents spam while allowing official/faculty announcements without throttling. |
| `handle_post_retraction()` + `posts_handle_retraction` | Sets `body = ''` and `image_url = NULL` when `status` changes to `'retracted'`. | Ensures retracted posts keep their visible retraction notice without retaining old body/images. |

---

## Row-Level Security Policies (`0003_rls_policies.sql`)

RLS is enabled on **all 6 tables**.

- **`profiles`**:
  - `profiles_select_authenticated`: Signed-in users can read profiles (needed to render post authors and role badges).
  - `profiles_update_own`: Users can update their own editable columns (`full_name`, `bio`, `interests`, `avatar_url`, `theme_mode`, `dark_theme_id`, `light_theme_id`, `last_seen_official_at`, `rules_accepted_at`), with `role` locked to `current_user_role()`.
  - `profiles_update_admin`: Admins can update other users' profiles (including changing roles, subject to `prevent_self_role_change` and `prevent_last_admin_removal`).
- **`clubs` & `club_admins`**:
  - `SELECT` for all signed-in users; `INSERT`/`UPDATE`/`DELETE` for `admin` only.
- **`posts`**:
  - `posts_select_visible`: Signed-in users see `live` and `retracted` posts; `hidden` and `removed` posts are visible only to `author_id` and `admin`.
  - `posts_insert_authenticated`: Signed-in users can insert under `author_id = auth.uid()`; `as_club = true` requires `is_club_admin(club_id)`; `is_official` / `is_pinned` require `faculty` or `admin`.
  - `posts_update_admin`: Only `admin` can update posts (moderation). Non-admins have **no** `UPDATE` policy because post editing is out of scope.
  - `posts_delete_own_or_admin`: Authors can delete their own posts; admins can delete any post.
- **`reports`**:
  - `reports_insert_authenticated`: Any signed-in user can insert with `reporter_id = auth.uid()`.
  - `reports_select_admin`, `reports_update_admin`, `reports_delete_admin`: Only `admin` can read, resolve/dismiss, or delete reports.
- **`research_papers`**:
  - `research_papers_select_authenticated`: Signed-in users can read papers.
  - `research_papers_insert_faculty_or_admin`, `update`, `delete`: Only `faculty` and `admin` can add, edit, or remove papers.

---

## Storage (`0004_storage.sql` & `0009_avatars.sql`)

- **Storage (`0004_storage.sql` & `0009_avatars.sql`)**:
  - **Bucket `post-images`**: `public = true`, `file_size_limit = 2097152` (2 MB), `allowed_mime_types = ['image/png', 'image/jpeg', 'image/webp']`.
  - **Bucket `avatars`**: `public = true`, `file_size_limit = 2097152` (2 MB), `allowed_mime_types = ['image/png', 'image/jpeg', 'image/webp']`.
- **Policies on `storage.objects`**:
  - `post_images_select_public`, `post_images_insert_own_folder`, `post_images_update_own_folder`, `post_images_delete_own_or_admin`.
  - `avatars_select_public`: Public read for `bucket_id = 'avatars'`.
  - `avatars_insert_own_folder`: Authenticated users can upload only strictly single-level safe filenames inside `<auth.uid()>/<filename>`.
  - `avatars_update_own_folder`: Authenticated users can update only inside `<auth.uid()>/`.
  - `avatars_delete_own_folder`: Authenticated users can delete only their own files inside `<auth.uid()>/`.
- **Profile constraint (`0009_avatars.sql`)**:
  - `profiles_avatar_url_check`: Ensures `avatar_url` is `NULL` or a valid `http(s)` public object URL inside `avatars/<id>/`.

---

## Manual Permission Test Checklist

Use test accounts for each role (`student`, `club_admin`, `faculty`, `admin`) and verify:

1. **Domain gating (`handle_new_user`)**:
   - Attempt signup with `user@gmail.com` or `user@fakezenithschool.ai` -> **must fail** with domain error.
   - Sign up with `user@zenithschool.ai` -> **must succeed** and auto-create `profiles` row with `role = 'student'`.
2. **Profile & role protection**:
   - As `student`, update own `full_name`, `bio`, `interests` -> **succeeds**.
   - As `student`, attempt `UPDATE profiles SET role = 'admin'` -> **fails**.
   - As `admin`, attempt to change **own** `role` -> **fails**.
   - As `admin`, change another user's `role` -> **succeeds**.
   - Attempt to demote or delete the **only** remaining `admin` -> **fails**.
3. **Posts & visibility**:
   - As `student`, insert post with `visibility = 'home'` and `club_id = NULL` -> **succeeds**.
   - As `student`, attempt `visibility = 'home'` with non-null `club_id`, or `visibility = 'club'` with `club_id = NULL` -> **fails** CHECK constraint.
   - As `student`, attempt `is_official = true` or `is_pinned = true` -> **fails** RLS.
   - As `student` (not in `club_admins`), attempt `as_club = true` -> **fails** RLS.
   - As `club_admin` (listed in `club_admins` for Club A), insert `as_club = true` for Club A -> **succeeds**; for Club B (not listed) -> **fails**.
   - As `faculty`, insert `is_official = true, is_pinned = true` -> **succeeds**.
   - As `student`, attempt `UPDATE` on own post -> **fails** (no `UPDATE` policy for non-admins).
   - As `student`, `DELETE` own post -> **succeeds**; `DELETE` someone else's post -> **fails**.
   - As `admin`, `UPDATE` a post's `status` to `'hidden'` -> other students cannot `SELECT` it, author and `admin` still can.
   - As `admin`, `UPDATE` a post's `status` to `'retracted'` -> `body` becomes `''` and `image_url` becomes `NULL`, visible to all signed-in users.
4. **Rate limit**:
   - As `student`, insert 10 posts within 1 hour -> **succeeds**; 11th post -> **fails** with friendly rate-limit message.
   - As `faculty` or `admin`, insert >10 posts within 1 hour -> **succeeds**.
5. **Reports & Research Papers**:
   - As `student`, report a post once -> **succeeds**; report the same post again -> **fails** (`unique (post_id, reporter_id)`).
   - As `student`, `SELECT` from `reports` -> **returns 0 rows / denied**; as `admin`, `SELECT` -> **succeeds**.
   - As `student`, insert into `research_papers` -> **fails**; as `faculty` or `admin` -> **succeeds**.
6. **Storage (`post-images`)**:
   - Upload PNG/JPEG/WEBP (< 2 MB) to `<own_uid>/test.webp` -> **succeeds**.
   - Attempt upload to `<other_uid>/test.webp` -> **fails**.
   - Attempt upload of `.gif` or > 2 MB file -> **fails**.
