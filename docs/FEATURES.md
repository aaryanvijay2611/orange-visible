# ORANGE Features & Feed Visibility Rules

This document explains in plain language how ORANGE stores and displays posts across the **Home feed** and **Club pages**.

---

## How Post Destinations Work (`home`, `club`, `both`)

Every post in `public.posts` has two fields that control where it appears:
- `visibility`: `'home'`, `'club'`, or `'both'`
- `club_id`: `NULL` or the UUID of a club in `public.clubs`

| Destination chosen in `/create` | Stored `visibility` | Stored `club_id` | Shown on Home feed (`/`)? | Shown on Club page (`/clubs/[slug]`)? |
| --- | --- | --- | --- | --- |
| **Home feed only** | `'home'` | `NULL` (must be empty) | **Yes** | **Never** |
| **A club only** | `'club'` | Required club UUID | **Never** | **Yes** (that club only) |
| **Home feed and a club** | `'both'` | Required club UUID | **Yes** | **Yes** (that club only) |

---

## Where the Rule Is Enforced

1. **Database constraint (`supabase/migrations/0001_schema.sql`)**:
   - `posts_visibility_club_check` ensures `visibility = 'home'` always has `club_id IS NULL`, and `visibility IN ('club', 'both')` always has `club_id IS NOT NULL`.
2. **Server-side validation (`src/app/(app)/create/actions.ts`)**:
   - `createPost()` rejects any submission where `visibility === 'home'` includes a `clubId`, or where `visibility === 'club' | 'both'` is missing a valid `clubId`.
   - It also checks `club_admins` before allowing `as_club = true`.
3. **Home feed query (`src/lib/posts/queries.ts`)**:
   - `getHomeFeedPosts()` and `getOfficialStripPosts()` filter with `.in("visibility", ["home", "both"])`, so **club-only (`'club'`) posts never appear on the home feed**.
4. **Club page query (`src/lib/posts/queries.ts`)**:
   - `getClubFeedPosts()` filters with `.eq("club_id", clubId).in("visibility", ["club", "both"])`, so **home-only (`'home'`) posts never appear on a club page**.

---

## How the Official Notification Bell Works

1. **Watermark on `profiles`**:
   - Every user has a `last_seen_official_at` timestamp in `public.profiles` (defaulting to account creation time).
2. **Server count query (`src/lib/posts/notifications.ts`)**:
   - `getUnreadOfficialCount()` runs a lightweight `HEAD` count query on `public.posts` where `is_official = true`, `status = 'live'`, and `created_at > last_seen_official_at`.
   - `AppShell` hides the badge at `0`, displays `1`–`9` for counts up to 9, and displays `9+` for 10 or more.
3. **Resetting on `/notifications`**:
   - Visiting `/notifications` loads all live official posts newer than `last_seen_official_at` (marked **New**) plus the 10 previous live official posts, then updates `profiles.last_seen_official_at` to `now()`.
4. **Why a count query instead of a `notifications` table?**:
   - Official notices are broadcast to everyone on campus. Using a single `last_seen_official_at` timestamp + count query avoids creating N per-user notification rows every time faculty publishes an announcement, keeps writes zero-overhead, and resets the badge in a single `UPDATE`.
