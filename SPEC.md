# ORANGE: Product and Technical Spec

## Purpose
ORANGE is a college platform with two jobs: (1) official, verified distribution of college information, and (2) a hangout space for students (projects, creative work, campus life, fun/memes). Official content must always be clearly distinguishable from casual content. Only users with a verified college email can enter. Founders, faculty and clubs will use and promote it.

## Stack (free tier only)
Next.js (App Router, TypeScript strict), Tailwind CSS, Supabase (Auth with email one-time codes, Postgres, Storage), deployed on Vercel. No paid services. Mobile-first, installable as a PWA.

## Roles
student (default), club_admin, faculty, admin. Admins also act as moderators. A user can never change their own role. Only admins change roles.

## Permissions (must be enforced in the database with row-level security, not only in the UI)
- Signed out: no access except the login page.
- Student: edit own profile (never role); create posts under their own name in the home feed or in any club's section; delete own posts; report posts; read live and retracted posts, clubs and research papers.
- Club admin: everything a student can do, plus post AS the club, only for clubs they administer.
- Faculty: everything a student can do, plus publish Official posts, pin posts, and add or remove research papers.
- Admin: everything, plus the admin dashboard.

## MVP features
1. Login with college email via a 6-digit code. Email domain restricted (domain comes from one configuration value, never hard-coded in many places).
2. Onboarding: real full name (required), short bio, interest tags, and a checkbox accepting the community rules.
3. Profiles: name, profile picture (upload, preview, replace, remove), role badge, bio, interest tags, Theme & Appearance preferences (independent Light and Dark preset selection with live previews synced across devices), the user's posts.
4. Home feed with category filter chips, newest first, pinned posts first, pagination, and an Official strip showing the 3 latest official posts.
5. Create post with a destination: home feed only, a club only, or both home feed and a club. Fields: category, title, body, optional link, optional image.
6. Clubs: club list, club page showing that club's posts, posting from inside a club page with the club preselected.
7. Official posts: Official badge, pinning, retraction (a retracted post stays visible with a Retracted label and no body).
8. Notification bell: badge count of live official posts newer than the user's last_seen_official_at; visiting the notifications page resets it.
9. Reporting: any user can report a post once; admins review reports.
10. Admin dashboard (admin only, guarded on the server): users (search, change role), clubs (create, edit, assign or remove club admins), reports (dismiss, hide, remove), posts (hide, remove, restore, retract), research papers (add, remove).
11. AI research hub: list of curated papers (title, authors, year, category, summary, original link) with category filter. Only faculty and admins add entries.
12. Campus & hangout posts: handled under the `Campus` category chip in the home feed (no separate Fun section).

## Out of scope (do NOT build, even if it seems easy)
Comments, upvotes, search, points or leaderboard, club membership or Join buttons, video uploads (video is only a pasted YouTube or Drive link shown as an embed or a button), campus journalism workflow, AI risk check, push or email notifications, editing a post after publishing, direct messages.

## Data model (plain description)
- profiles: id (same as auth user id), full_name, email, role, bio, interests (list), avatar_url (optional profile picture URL in Supabase Storage), theme_mode (`dark` | `light`), dark_theme_id, light_theme_id, last_seen_official_at, rules_accepted_at, created_at.
- clubs: id, name, slug (unique), description, emoji, created_at.
- club_admins: club_id, user_id (together unique).
- posts: id, author_id, club_id (nullable), visibility (home | club | both), as_club (boolean), category (official | research | project | creative | campus | fun), title, body, image_url, link_url, is_official, is_pinned, status (live | hidden | removed | retracted), created_at.
- reports: id, post_id, reporter_id, reason, status (open | resolved), created_at; one report per user per post.
- research_papers: id, title, authors, year, category, summary, link_url, created_by, created_at.

## Post rules
- visibility home: club_id must be empty. visibility club or both: club_id is required.
- as_club is allowed only when club_id is set and the author administers that club.
- is_official and is_pinned may be set only by faculty or admin.
- hidden and removed posts are visible only to their author and admins. live and retracted posts are visible to everyone signed in.
- A user may delete their own posts. A user may create at most 10 posts per hour.

## Feed rules
- Home feed: posts with visibility home or both, status live or retracted, pinned first then newest first, optional category filter.
- Club page: that club's posts with visibility club or both, same ordering.
- A club-only post must NEVER appear in the home feed. A home-only post must NEVER appear on a club page.

## Limits
Title at most 90 characters. Body at most 700 characters. Images compressed in the browser to at most 1 MB and 1600 px on the longest side, server limit 2 MB, types png, jpeg, webp.

## Design
Centralized multi-preset theme system (`src/lib/themes/registry.ts`) supporting independent Dark and Light mode user selections synced to `public.profiles` and cached locally for zero-FOUC paint. Built-in presets: Dark **Emerald Glass** default (`#17251f` background, `#1d3028` surface, frosted glass panels `rgba(52,70,61,.58)` / `rgba(63,82,72,.72)`, `#f7f5ed` text, `#b7c0b5` muted, `#f4a261` orange, `#e7833d` deep orange, `#8bb77b` / `#42664a` green), Dark **Obsidian Orange** OLED mode (`#0A0A0A` base, `#070708` rail, `#141414` / `#1E1E1E` tonal surfaces, `#FF7A00` primary, `#EF4444` secondary, `#F5F5F7` text, `#A1A1AA` muted), and Light **Warm Cream** default (`#f5eee5` / `#fff9f3` background, `#344238` ink, `#667268` muted). Font: Inter. Rounded frosted glass or tonal panels, subtle hairline borders, and custom `ORANGE` leaf-`O` wordmark. Desktop uses a sticky sidebar + topbar (`Notifications`, theme toggle, avatar) and a Home layout with `What's New`, `Daily Posts`, and `Discover`; mobile uses a compact topbar and floating glass bottom navigation with a centre `+` Create button, tap targets at least 44 px. Official content has a warm orange-tinted gradient card, Official badge, and full date; fun content looks lighter. Every screen needs a loading state (skeleton), an empty state with a next action, and a friendly error state. Text contrast at least 4.5 to 1. Lightweight GPU-composited motion (120 to 240 ms) respecting `prefers-reduced-motion`.

## Engineering conventions
- TypeScript strict; no any unless justified in a comment.
- Folder layout: src/app (routes), src/components, src/lib (supabase clients, helpers, constants), src/types, supabase/migrations (numbered SQL files, never edit one that has been applied; add a new one), docs/.
- Reads in server components where practical; writes through server actions or direct Supabase calls protected by row-level security.
- Never use the Supabase service role key in browser code. Never commit secrets. Environment variable names are documented in .env.example; values only ever live in .env.local.
- Every table has row-level security enabled. Never disable it to make something work.
- Validate all user input on the server side as well as in the form.
