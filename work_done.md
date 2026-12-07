# work_done.md — ORANGE Project Log and Registry

## 1. Project summary
ORANGE is a college platform built to serve two core purposes: (1) official, verified distribution of college information, and (2) a student hangout space for sharing projects, creative work, campus life, and fun/memes. Official content is always visually and structurally distinguishable from casual content, and access is restricted exclusively to users with a verified college email address.

ORANGE is built for students, club administrators, faculty, and college admins/moderators, with founders, faculty, and clubs actively using and promoting it. The platform is mobile-first, installable as a PWA, and built strictly on free-tier services (Next.js App Router with strict TypeScript, Tailwind CSS, Supabase Auth/Postgres/Storage, and Vercel).

## 2. Current status and next step
- **Current status**: Step 40 complete (code & SQL migration ready; cross-device DB sync awaiting manual Supabase SQL run). Implemented the centralized **Theme & Appearance** engine (`src/lib/themes/types.ts`, `src/lib/themes/registry.ts` with `Emerald Glass`, `Obsidian Orange`, and `Warm Cream`, `ThemePrePaintScript`, upgraded `ThemeProvider`, variable-driven `globals.css` & UI components, `0010_theme_preferences.sql`, `saveThemePreferences`/`saveThemeModePreference`, and `ThemePreferencesPanel` on `/profile` with independent Dark/Light selection and live previews).
- **Next step**: Run `supabase/migrations/0009_avatars.sql` and `supabase/migrations/0010_theme_preferences.sql` in the Supabase SQL Editor (`PENDING MANUAL` in Section 6), then verify cross-device Theme & Appearance persistence and profile pictures live.

## 3. File and directory map
- `/Users/aaryanvijay/Desktop/Orange/SPEC.md` — Complete product and technical specification for ORANGE.
- `/Users/aaryanvijay/Desktop/Orange/AGENTS.md` — Mandatory operating rules for all engineers and coding agents working on ORANGE.
- `/Users/aaryanvijay/Desktop/Orange/work_done.md` — Living project log, registries (files, DB objects, env vars, dependencies, decisions, manual steps), and chronological task history.
- `/Users/aaryanvijay/Desktop/Orange/README.md` — Project overview, setup instructions, npm scripts, and links to spec/docs.
- `/Users/aaryanvijay/Desktop/Orange/.env.example` — Template of required environment variable names (empty values) with comments.
- `/Users/aaryanvijay/Desktop/Orange/.gitignore` — Git ignore rules excluding `node_modules`, `.next`, and all `.env*` files except `!.env.example`.
- `/Users/aaryanvijay/Desktop/Orange/package.json` — Project manifest (`orange`), dependencies, and `dev`/`build`/`start`/`lint`/`typecheck` scripts.
- `/Users/aaryanvijay/Desktop/Orange/package-lock.json` — Locked npm dependency tree.
- `/Users/aaryanvijay/Desktop/Orange/tsconfig.json` — TypeScript configuration (`strict: true`, `@/*` path alias to `./src/*`).
- `/Users/aaryanvijay/Desktop/Orange/next.config.ts` — Next.js configuration file.
- `/Users/aaryanvijay/Desktop/Orange/eslint.config.mjs` — ESLint flat config extending Next.js core-web-vitals and TypeScript rules.
- `/Users/aaryanvijay/Desktop/Orange/next-env.d.ts` — Next.js TypeScript ambient declarations (gitignored).
- `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx` — Root layout loading Google `Inter` font globally and applying `bg-cream text-ink`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css` — Global Tailwind v4 stylesheet defining SPEC.md palette tokens, accessible 4.5:1 text/fill tokens, Inter font, and focus-visible ring.
- `/Users/aaryanvijay/Desktop/Orange/src/app/loading.tsx` — App-level loading skeleton screen.
- `/Users/aaryanvijay/Desktop/Orange/src/app/error.tsx` — App-level error boundary rendering `ErrorState` with retry.
- `/Users/aaryanvijay/Desktop/Orange/src/app/not-found.tsx` — Friendly custom 404 page with navigation back to `/` and `/clubs`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/manifest.ts` — Web app manifest (`ORANGE`, standalone, cream background, deep orange theme, 192/512 icons).
- `/Users/aaryanvijay/Desktop/Orange/src/app/robots.ts` — Disallows all search engine crawling (`disallow: /`) for the login-only app.
- `/Users/aaryanvijay/Desktop/Orange/public/icons/icon-192.png` — Placeholder 192x192 PWA icon (to be replaced with real logo).
- `/Users/aaryanvijay/Desktop/Orange/public/icons/icon-512.png` — Placeholder 512x512 PWA icon (to be replaced with real logo).
- `/Users/aaryanvijay/Desktop/Orange/public/icons/apple-touch-icon.png` — Placeholder 180x180 Apple touch icon (to be replaced with real logo).
- `/Users/aaryanvijay/Desktop/Orange/public/brand/orange-logo.png` — Transparent custom ORANGE logo PNG (`761x354`) with 1.3x pixelated O + leaf and glossy `"range"` lettering.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx` — Signed-in route group layout wrapping pages in `AppShell` (excludes `/login`, `/onboarding`, `/rules`).
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx` — Home feed page with Official strip, category filter chips, and paginated feed.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx` — User profile page showing avatar (with upload/preview/replace/remove controls & lightbox), name, role badge, bio, interests, `ThemePreferencesPanel`, and own posts.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/actions.ts` — Server actions (`updateProfileAvatar`, `removeProfileAvatar`) validating ownership/storage existence and cleaning up old avatar objects.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/theme-actions.ts` — Server actions (`saveThemePreferences`, `saveThemeModePreference`) validating and persisting per-user mode and Light/Dark preset IDs to Supabase.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/page.tsx` — Create post page supporting destination/club query-param preselection.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx` — Client create-post form with live counters, link preview, and browser image compression.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/actions.ts` — `createPost` and `deletePost` server actions with full server-side validation.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx` — Clubs directory page listing all clubs as cards.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx` — Club detail page with `Run by` admins, preselected post link, and club feed.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/not-found.tsx` — Friendly not-found page for unknown club slugs.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/notifications/page.tsx` — Official notifications page listing unseen (`New`) and 10 previous official posts and resetting `last_seen_official_at`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/layout.tsx` — Server-guarded Admin layout wrapping `/admin/*` with `requireAdminPage()` and `AdminTabs`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/page.tsx` — Redirects `/admin` to `/admin/users`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/not-found.tsx` — Not-found page shown to non-admins accessing `/admin/*`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/actions.ts` — Server-guarded admin actions (`changeUserRole`, `createClub`, `updateClub`, `addClubAdmin`, `removeClubAdmin`).
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/page.tsx` & `users-client.tsx` — Searchable user list and role-change confirmation UI.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/page.tsx` & `clubs-client.tsx` — Club create/edit and club-admin assignment UI.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/page.tsx` & `reports-client.tsx` — Open reports grouped by post (Dismiss/Hide/Remove) and resolved reports view.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/page.tsx` & `posts-client.tsx` — Latest 50 posts moderation table with status/category filters and Hide/Remove/Restore/Retract.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/research/page.tsx` — Admin research paper management tab reusing `ResearchManager`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/page.tsx` — AI Research Hub page with URL-param category filter chips and faculty/admin controls.
- `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/add/page.tsx` — Faculty/admin-only Add Paper page reusing `ResearchManager`.
- `/Users/aaryanvijay/Desktop/Orange/src/app/favicon.ico` — Default app favicon.
- `/Users/aaryanvijay/Desktop/Orange/src/app/login/page.tsx` — Two-stage college email OTP login page.
- `/Users/aaryanvijay/Desktop/Orange/src/app/login/login-form.tsx` — Client login form (email domain check, 6-digit OTP verify, 60s resend cooldown, error mapping).
- `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/page.tsx` — Onboarding page requiring full name and rules acceptance before accessing protected routes.
- `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/onboarding-form.tsx` — Interactive onboarding form (full name, bio, interest tags, rules checkbox).
- `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/actions.ts` — `completeOnboarding` server action with server-side validation.
- `/Users/aaryanvijay/Desktop/Orange/src/app/rules/page.tsx` — Draft community rules page (awaiting owner review and approval).
- `/Users/aaryanvijay/Desktop/Orange/src/proxy.ts` — Next.js 16 proxy entrypoint refreshing Supabase sessions and enforcing auth + onboarding redirects.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/constants.ts` — Shared `INTEREST_OPTIONS`, `getAllowedEmailDomain()`, and `isAllowedCollegeEmail()`.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/format.ts` — Post category labels, feed filter chips, relative time, and full official date/time formatters.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/report-actions.ts` — `submitReport()` server action with reason validation and duplicate-report error mapping.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/like-actions.ts` — `likePost()` and `unlikePost()` server actions calling atomic idempotent Supabase RPCs.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/report-constants.ts` — Shared `REPORT_REASONS` and `ReportReason` type (client-safe).
- `/Users/aaryanvijay/Desktop/Orange/src/lib/research/actions.ts` — Shared `addResearchPaper()` and `removeResearchPaper()` server actions (faculty & admin).
- `/Users/aaryanvijay/Desktop/Orange/src/lib/research/constants.ts` — Shared `RESEARCH_CATEGORIES` constant (client-safe).
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts` — Browser-side Supabase queries for client-rendered feeds, clubs, profile, and notifications.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/onboarding-check.ts` — Client-safe `isOnboardingComplete()` helper.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/profile-events.ts` — Lightweight client event emitter synchronizing avatar updates between `/profile` and `AppShell`.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/image.ts` — Browser image validation (MIME, magic bytes, 15 MB ceiling) and canvas compression (including 1:1 avatar crop to `<= 512 KB`, `<= 512 px`).
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/link-safety.ts` — Adult/NSFW domain blocklist, adult TLD check, and URL shortener ban (`validateSafeHttpUrl`, `findBlockedUrlInText`).
- `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/validation.ts` — `validateHttpUrl()`, `isVideoShareLink()` (YouTube / Google Drive detection), and re-exports of link-safety validators.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/profile.ts` — Server helpers `getCurrentProfile()`, `isOnboardingComplete()`, and `requireOnboardedProfile()`.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/admin.ts` — Shared server-side admin guards `requireAdminPage()` and `requireAdminAction()`.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/actions.ts` — `signOut` server action.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/env.ts` — Helper validating presence of public Supabase env vars without exposing values.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/client.ts` — Browser Supabase client helper (`createBrowserClient`) for Client Components.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/server.ts` — Server Supabase client helper (`createServerClient` with `cookies()`) for Server Components, Actions, and Route Handlers.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/proxy.ts` — Session refresh, `/login` redirect, and `/onboarding` guard (`updateSession`) used by `src/proxy.ts`.
- `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts` — TypeScript `Role` and `Profile` definitions.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/clubs/constants.ts` — 12 club card text-color presets, 3 MB club image constant, and preset lookup helpers.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/motion/tokens.ts` — Centralized Motion duration tokens, easing curves, spring configs, tap feedback, and reusable variants.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/themes/types.ts` — TypeScript contracts (`ThemeMode`, `ThemeId`, `ThemeTokens`, `ThemePreset`, `ThemePreferences`) for the centralized theme engine.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/themes/registry.ts` — Single centralized theme preset registry (`THEME_PRESETS`: `Emerald Glass`, `Obsidian Orange`, `Warm Cream`), CSS variable generator, validator, and pre-paint script builder.
- `/Users/aaryanvijay/Desktop/Orange/src/components/motion/motion-provider.tsx` — Global `LazyMotion` (`domAnimation`, `strict`) + `MotionConfig` (`reducedMotion="user"`) wrapper.
- `/Users/aaryanvijay/Desktop/Orange/src/components/motion/primitives.tsx` — Reusable `MotionPage`, `MotionFeedItem`, and `SmoothImage` components.
- `/Users/aaryanvijay/Desktop/Orange/src/components/theme/theme-pre-paint-script.tsx` — Client `useServerInsertedHTML` component injecting the registry stylesheet and synchronous zero-FOUC pre-paint script.
- `/Users/aaryanvijay/Desktop/Orange/src/components/theme/theme-provider.tsx` — Centralized `ThemeProvider` and `useTheme` managing independent Light/Dark presets, live preview, localStorage cache, and Supabase sync.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/brand-wordmark.tsx` — Signature `ORANGE` logo wordmark rendering the transparent custom pixel-`O` + glossy `"range"` PNG (`/brand/orange-logo.png`).
- `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-card.tsx` — Reusable 1:1 square club card component with background image, contrast scrim, and text color support.
- `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-appearance-fields.tsx` — Shared form fields for club tagline, 3 MB card image upload, 12 text-color presets, and live 1:1 preview.
- `/Users/aaryanvijay/Desktop/Orange/src/components/README.md` — Documents `src/components` (shared UI components).
- `/Users/aaryanvijay/Desktop/Orange/src/lib/sidebar/state.ts` — Shared sidebar sizing constants, `{ width, collapsed }` localStorage persistence helpers, and pre-paint script string.
- `/Users/aaryanvijay/Desktop/Orange/src/components/shell/sidebar-pre-paint-script.tsx` — Client `useServerInsertedHTML` helper injecting the sidebar pre-paint script once during SSR without React dev `<script>` errors.
- `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx` — Signed-in navigation shell (desktop collapsible/hover-peek/resizable sidebar, desktop topbar greeting/bell/theme toggle, preserved mobile topbar & bottom nav) displaying user profile picture.
- `/Users/aaryanvijay/Desktop/Orange/src/components/profile/avatar-editor-dialog.tsx` — Accessible modal for choosing/dropping, validating, previewing, saving, replacing, and removing a profile picture.
- `/Users/aaryanvijay/Desktop/Orange/src/components/profile/theme-preferences-panel.tsx` — Profile **Theme & Appearance** section dynamically rendering Light and Dark preset cards with live miniature previews and temporary live app preview before applying.
- `/Users/aaryanvijay/Desktop/Orange/src/components/admin/admin-tabs.tsx` — Admin dashboard tab bar (`Users`, `Clubs`, `Reports`, `Posts`, `Research`).
- `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx` — Shared Research paper add/list/remove UI for `/admin/research` and `/research`.
- `/Users/aaryanvijay/Desktop/Orange/src/components/posts/like-button.tsx` — Optimistic, race-safe `LikeButton` with per-post intent coalescing, accessible contrast, subtle Motion pop, and error rollback.
- `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` — `PostCard` component for official, club, student, and retracted posts.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/index.ts` — Barrel exports for shared UI kit components.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/button.tsx` — `Button` (`primary`, `secondary`, `danger`, `isLoading`).
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/card.tsx` — `Card` (`default`, `official`, `fun`).
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/badge.tsx` — `Badge` (`official`, `club`, `faculty`, `admin`, `retracted`, `role`, `neutral`).
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/avatar.tsx` — `Avatar` (profile picture with `next/image` + `onError` initials gradient fallback; `xs`, `sm`, `md`, `lg`, `xl`) and `getInitials`.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/skeleton.tsx` — `Skeleton` loading placeholder.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/empty-state.tsx` — `EmptyState` (message + next action).
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/error-state.tsx` — `ErrorState` (friendly message + retry).
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/dialog.tsx` — `Dialog` accessible modal.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/image-preview-dialog.tsx` — `ImagePreviewDialog` accessible full-size image lightbox modal.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/toast.tsx` — `ToastProvider` and `useToast` hook.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/text-field.tsx` — `TextField` labeled input.
- `/Users/aaryanvijay/Desktop/Orange/src/components/ui/select.tsx` — `Select` labeled dropdown.
- `/Users/aaryanvijay/Desktop/Orange/src/lib/README.md` — Documents `src/lib` (Supabase clients, helpers, constants).
- `/Users/aaryanvijay/Desktop/Orange/src/types/README.md` — Documents `src/types` (shared TypeScript types and database interfaces).
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/README.md` — Documents `supabase/migrations` (numbered SQL migrations).
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0001_schema.sql` — Core Postgres tables, constraints, foreign keys, and feed/rate-limit indexes.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0002_functions_and_triggers.sql` — Security-definer helpers and triggers for domain signup, role/admin protection, rate limit, and retraction.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0003_rls_policies.sql` — Enables RLS on all 6 tables and defines role-based access policies.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0004_storage.sql` — Creates `post-images` storage bucket and folder-scoped `storage.objects` policies.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0005_security_hardening.sql` — Forces server-side `created_at` on posts/reports and hardens `posts`/`reports` `INSERT` policies.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0006_club_cards.sql` — Adds `tagline`, `image_url`, `text_color` to `public.clubs` and creates the 3 MB `club-images` storage bucket + admin policies.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0007_link_safety.sql` — Enforces adult domain/TLD blocklist and URL shortener ban on `public.posts` and `public.research_papers` via `BEFORE INSERT OR UPDATE` triggers.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0008_post_likes.sql` — Adds `public.post_likes` (`PK (post_id, user_id)`), `public.posts.like_count`, atomic sync/tamper-protection triggers, RLS policies, `viewer_has_liked(posts)`, and idempotent `like_post(uuid)` / `unlike_post(uuid)` RPCs.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0009_avatars.sql` — Creates the `avatars` storage bucket (2 MB, PNG/JPEG/WebP), strict `auth.uid()`-scoped `storage.objects` policies, and `profiles_avatar_url_check` constraint.
- `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0010_theme_preferences.sql` — Adds `theme_mode`, `dark_theme_id`, and `light_theme_id` columns with format `CHECK` constraints to `public.profiles`.
- `/Users/aaryanvijay/Desktop/Orange/supabase/seed.sql` — Development-only sample data inserting 2 example clubs.
- `/Users/aaryanvijay/Desktop/Orange/supabase/seed_test_students.sql` — Development-only script inserting/polishing 5 onboarded student test accounts (`student1`–`student5@zenithschool.ai`).
- `/Users/aaryanvijay/Desktop/Orange/supabase/seed_official_posts.sql` — Development-only script inserting 3 Official posts to populate Home `What's New` and `/notifications`.
- `/Users/aaryanvijay/Desktop/Orange/docs/README.md` — Documents `docs` (project documentation and architecture notes).
- `/Users/aaryanvijay/Desktop/Orange/docs/DATABASE.md` — Plain-language documentation of all DB objects, rationale, and manual permission test checklist.
- `/Users/aaryanvijay/Desktop/Orange/docs/SECURITY_REVIEW.md` — Adversarial security review covering 15 attack vectors and hardening fixes.
- `/Users/aaryanvijay/Desktop/Orange/docs/FEATURES.md` — Plain-language guide to `home`, `club`, and `both` post visibility rules and enforcement locations.
- `/Users/aaryanvijay/Desktop/Orange/docs/TESTING.md` — Manual test matrix across all 5 user states (`Signed out`, `Student`, `Club admin`, `Faculty`, `Admin`), phone-size checks, and upload tests.
- `/Users/aaryanvijay/Desktop/Orange/docs/DEPLOYMENT.md` — Step-by-step production deployment guide (GitHub, Vercel, Supabase URLs, custom SMTP, storage check, phone smoke test, rollback, initial role assignment).
- `/Users/aaryanvijay/Desktop/Orange/docs/current_ui_mockup.html` — Standalone interactive HTML mockup of ORANGE's current UI across all routes (`Home`, `Clubs`, `Club Detail`, `Research`, `Create`, `Notifications`, `Profile`, `Admin`, `Login`, `Onboarding`, `Rules`).
- `/Users/aaryanvijay/Desktop/Orange/docs/desktop_glass_mockup.html` — Standalone interactive desktop HTML mockup combining the uploaded `FOR LAPTOPS` wireframe layout with the glass UI style.
- `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_1_unboxed_panels.html` — Standalone interactive HTML mockup for Edge Option 1 (unboxed section headers + full-column cards).
- `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_2_full_bleed_images.html` — Standalone interactive HTML mockup for Edge Option 2 (full-bleed edge-to-edge post images).
- `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_3_mobile_full_width.html` — Standalone interactive HTML mockup for Edge Option 3 (full-viewport-width mobile panels & cards).
- `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_4_zero_card_gaps.html` — Standalone interactive HTML mockup for Edge Option 4 (zero gaps between adjacent cards inside panels).

## 4. Database objects registry
- **Tables (`0001_schema.sql`)**:
  - `public.profiles` — Identity (`id` FK -> `auth.users` `ON DELETE CASCADE`, `email`, `role`), profile details (`full_name`, `bio`, `interests`, `avatar_url`), timestamps (`last_seen_official_at`, `rules_accepted_at`, `created_at`).
  - `public.clubs` — Campus clubs (`id`, `name`, `slug` unique, `description`, `emoji`, `created_at`).
  - `public.club_admins` — Club-to-admin mapping (`club_id` FK -> `clubs` `ON DELETE CASCADE`, `user_id` FK -> `profiles` `ON DELETE CASCADE`, `created_at`, PK `(club_id, user_id)`).
  - `public.posts` — Feed/club posts (`id`, `author_id` FK -> `profiles` `ON DELETE CASCADE`, `club_id` FK -> `clubs` `ON DELETE SET NULL`, `visibility`, `as_club`, `category`, `title`, `body`, `image_url`, `link_url`, `is_official`, `is_pinned`, `status`, `created_at`) + `posts_visibility_club_check`, `posts_as_club_requires_club_check`.
  - `public.reports` — Moderation reports (`id`, `post_id` FK -> `posts` `ON DELETE CASCADE`, `reporter_id` FK -> `profiles` `ON DELETE CASCADE`, `reason` 1–500 trimmed chars, `status`, `created_at`, unique `(post_id, reporter_id)`).
  - `public.research_papers` — Curated AI papers (`id`, `title`, `authors`, `year`, `category`, `summary`, `link_url`, `created_by` FK -> `profiles` `ON DELETE RESTRICT`, `created_at`).
- **Indexes (`0001_schema.sql`)**:
  - `posts_home_feed_idx` on `public.posts (is_pinned desc, created_at desc)` — Pinned-first, newest-first home feed ordering.
  - `posts_club_feed_idx` on `public.posts (club_id, is_pinned desc, created_at desc) where club_id is not null` — Composite club feed ordering.
  - `posts_author_created_idx` on `public.posts (author_id, created_at desc)` — Profile posts & hourly rate-limit lookup.
  - `research_papers_category_created_idx` on `public.research_papers (category, created_at desc)` — Category-filtered research hub listing.
- **Functions & Triggers (`0002_functions_and_triggers.sql`)**:
  - `public.current_user_role()` — `SECURITY DEFINER`, `SET search_path = public` role lookup preventing RLS recursion.
  - `public.is_club_admin(uuid)` — `SECURITY DEFINER`, `SET search_path = public` check on `club_admins`.
  - `public.handle_new_user()` + trigger `on_auth_user_created` (`auth.users`) — Enforces `lower(email) LIKE '%@zenithschool.ai'` and inserts `profiles` row.
  - `public.prevent_self_role_change()` + trigger `profiles_prevent_self_role_change` (`public.profiles`) — Allows `auth.uid() IS NULL`; otherwise blocks non-admins and self-role changes and protects `id`, `email`, `created_at`.
  - `public.prevent_last_admin_removal()` + trigger `profiles_prevent_last_admin_removal` (`public.profiles`) — Blocks demoting or deleting the last `admin`.
  - `public.enforce_post_rate_limit()` + trigger `posts_enforce_rate_limit` (`public.posts`) — Limits non-faculty/non-admin users to 10 posts/hour.
  - `public.handle_post_retraction()` + trigger `posts_handle_retraction` (`public.posts`) — Blanks `body` and `image_url` when `status` becomes `'retracted'`.
- **RLS Policies (`0003_rls_policies.sql`)**:
  - `profiles`: `profiles_select_authenticated`, `profiles_update_own`, `profiles_update_admin`.
  - `clubs`: `clubs_select_authenticated`, `clubs_insert_admin`, `clubs_update_admin`, `clubs_delete_admin`.
  - `club_admins`: `club_admins_select_authenticated`, `club_admins_insert_admin`, `club_admins_update_admin`, `club_admins_delete_admin`.
  - `posts`: `posts_select_visible`, `posts_insert_authenticated`, `posts_update_admin`, `posts_delete_own_or_admin`.
  - `reports`: `reports_insert_authenticated`, `reports_select_admin`, `reports_update_admin`, `reports_delete_admin`.
  - `research_papers`: `research_papers_select_authenticated`, `research_papers_insert_faculty_or_admin`, `research_papers_update_faculty_or_admin`, `research_papers_delete_faculty_or_admin`.
- **Storage Bucket & Policies (`0004_storage.sql`)**:
  - Bucket `post-images` (`public = true`, 2 MB limit, `image/png`, `image/jpeg`, `image/webp`).
  - `storage.objects` policies: `post_images_select_public`, `post_images_insert_own_folder`, `post_images_update_own_folder`, `post_images_delete_own_or_admin`.
- **Security Hardening (`0005_security_hardening.sql`)**:
  - `public.force_server_created_at()` + triggers `posts_force_created_at` (`public.posts`) and `reports_force_created_at` (`public.reports`) — Overwrites client-supplied `created_at` with `now()`.
  - Updated `posts_insert_authenticated` (`public.posts`) — Enforces `status = 'live'` and restricts `category = 'official'` to `faculty` and `admin`.
  - Updated `reports_insert_authenticated` (`public.reports`) — Restricts reporting to `live` posts.

- **Club Cards & Storage (`0006_club_cards.sql`)**:
  - `public.clubs` new columns: `tagline` (<= 120 chars), `image_url`, `text_color` (<= 16 chars, default `#FFFFFF`).
  - Bucket `club-images` (`public = true`, 3 MB limit, `image/png`, `image/jpeg`, `image/webp`) + `storage.objects` policies (`club_images_select_public`, `club_images_insert_admin`, `club_images_update_admin`, `club_images_delete_admin`).
- **Link Safety Triggers (`0007_link_safety.sql`)**:
  - `public.assert_safe_url(text, boolean)` — Rejects URL shorteners, adult TLDs (`.xxx`, `.porn`, `.sex`, `.adult`), and blocked adult/NSFW domains (including subdomains, userinfo bypasses, and trailing dots).
  - `public.enforce_safe_post_links()` + trigger `posts_enforce_safe_links` (`public.posts`) — Validates `link_url` and inline `http(s)://` URLs in `title` and `body`.
  - `public.enforce_safe_research_links()` + trigger `research_papers_enforce_safe_links` (`public.research_papers`) — Validates `link_url` and inline `http(s)://` URLs in `title` and `summary`.
- **Post Likes (`0008_post_likes.sql`)**:
  - `public.posts.like_count` (`integer not null default 0 check (like_count >= 0)`) — Denormalized like count for O(1) feed reads.
  - `public.post_likes` (`post_id`, `user_id`, `created_at`, `PK (post_id, user_id)`) + `post_likes_user_post_idx` — Enforces one like per `(post_id, user_id)` at the database level.
  - `public.sync_post_like_count()` + trigger `post_likes_sync_count` (`AFTER INSERT OR DELETE` on `post_likes`), `post_likes_force_created_at`, and `public.protect_post_like_count()` + trigger `posts_protect_like_count` (`BEFORE INSERT OR UPDATE` on `posts`).
  - RLS on `public.post_likes`: `post_likes_select_visible`, `post_likes_insert_authenticated` (own `user_id` + `live` posts only), `post_likes_delete_own` (own `user_id` only).
  - `public.viewer_has_liked(public.posts)`, `public.like_post(uuid)`, `public.unlike_post(uuid)` — Computed column and atomic idempotent RPCs.
- **Profile Picture Storage & Validation (`0009_avatars.sql`)**:
  - Bucket `avatars` (`public = true`, 2 MB limit, `image/png`, `image/jpeg`, `image/webp`).
  - `storage.objects` policies: `avatars_select_public`, `avatars_insert_own_folder`, `avatars_update_own_folder`, `avatars_delete_own_folder` (strict single-level `<auth.uid()>/<filename>` folder + filename regex enforcement).
  - Constraint `profiles_avatar_url_check` on `public.profiles` — Enforces `avatar_url` is `NULL` or a valid `http(s)` public URL inside `avatars/<id>/`.
- **Theme Preferences (`0010_theme_preferences.sql`)**:
  - `public.profiles` new columns: `theme_mode` (`text not null default 'dark' check (theme_mode in ('dark', 'light'))`), `dark_theme_id` (`text not null default 'emerald-glass'`, slug format check `^[a-z0-9-]+$`, length 1–64), `light_theme_id` (`text not null default 'warm-cream'`, slug format check `^[a-z0-9-]+$`, length 1–64).

## 5. Environment variables registry
- `NEXT_PUBLIC_SUPABASE_URL` — Public Supabase project URL used by browser and server clients (defined in `.env.example`, value only in `.env.local`).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Public Supabase anonymous/publishable key safe for client usage with RLS enabled (defined in `.env.example`, value only in `.env.local`).
- `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN` — Single configuration value restricting login to verified college email addresses on this domain (defined in `.env.example`, value only in `.env.local`).

## 6. Manual setup checklist
- `DONE` — Create a free Supabase project named `orange` in the region closest to India (e.g., `ap-south-1` Mumbai) and save the database password safely.
- `DONE` — Copy the Project URL and `anon` (publishable) key from Supabase (`Project Settings` -> `Data API` / `API Keys` or `API`) and create `.env.local` in the project root with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN` (never commit `.env.local`, never paste keys in chat, never use the service role key).
- `DONE` — In Supabase `Authentication` -> `Sign In / Providers` -> `Email`, ensure Email sign-in (with OTP) is enabled.
- `DONE` — In Supabase `Authentication` -> `Email Templates`, update the `Magic Link` (and `Confirm signup`) template to display the 6-digit code using `{{ .Token }}` instead of only a link.
- `DONE` — In Supabase `Authentication` -> `URL Configuration`, set `Site URL` to `http://localhost:3000` and add `http://localhost:3000/**` under `Redirect URLs`.
- `PENDING MANUAL` — Before production launch, configure a custom SMTP email sender in Supabase (`Project Settings` -> `Authentication` -> `SMTP Settings`), because the built-in email sender has a very low hourly rate limit (deferred by user for later).
- `DONE` — Run `supabase/migrations/0001_schema.sql`, `0002_functions_and_triggers.sql`, `0003_rls_policies.sql`, `0004_storage.sql`, and `0005_security_hardening.sql` in exact order in the Supabase SQL Editor (and optionally `supabase/seed.sql` in development only).
- `DONE` — Run `supabase/migrations/0006_club_cards.sql` in the Supabase SQL Editor to add `clubs.tagline`, `clubs.image_url`, `clubs.text_color`, and the `club-images` 3 MB storage bucket.
- `PENDING MANUAL` — Run `supabase/migrations/0007_link_safety.sql` in the Supabase SQL Editor to enforce the adult domain blocklist and URL shortener ban at the Postgres trigger layer.
- `DONE` — Run `supabase/migrations/0008_post_likes.sql` in the Supabase SQL Editor to create `public.post_likes`, `public.posts.like_count`, triggers, RLS policies, `viewer_has_liked`, and `like_post` / `unlike_post` RPCs.
- `PENDING MANUAL` — Run `supabase/migrations/0009_avatars.sql` in the Supabase SQL Editor to create the `avatars` storage bucket, folder-scoped `storage.objects` policies, and `profiles_avatar_url_check` constraint.
- `PENDING MANUAL` — Run `supabase/migrations/0010_theme_preferences.sql` in the Supabase SQL Editor to add `theme_mode`, `dark_theme_id`, and `light_theme_id` columns on `public.profiles` for cross-session and cross-device theme persistence.
- `PENDING MANUAL` — Review and approve the draft community rules text in `src/app/rules/page.tsx` (`/rules`).
- `PENDING MANUAL` — Replace placeholder PWA icons (`public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`) with the real ORANGE logo.
- `PENDING MANUAL` — Push the repository to a new private GitHub repo, import into Vercel, and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN`.
- `PENDING MANUAL` — Update Supabase `Site URL` and `Redirect URLs` to the live Vercel URL (`https://<your-app>.vercel.app` and `https://<your-app>.vercel.app/**`).
- `PENDING MANUAL` — Verify `post-images` storage uploads on the live site, run the phone smoke test (`docs/DEPLOYMENT.md` §6), and assign the first admin/faculty/club admins (`docs/DEPLOYMENT.md` §8).

## 7. Dependencies registry
- `next` (`16.4.6`) — React full-stack framework (App Router, SSR/RSC, build tooling).
- `react` (`19.3.0`) — UI library required by Next.js.
- `react-dom` (`19.3.0`) — React DOM renderer required by Next.js.
- `@supabase/supabase-js` (`^2.119.2`) — Official Supabase JavaScript/TypeScript client SDK.
- `@supabase/ssr` (`^0.12.7`) — Official Supabase SSR cookie-based auth helpers for Next.js App Router.
- `lucide-react` (`^1.84.0`) — Lightweight, tree-shakeable SVG icon library for navigation and UI states.
- `motion` (`^14.14.0`) — GPU-composited React animation library (`LazyMotion` + `domAnimation`, `MotionConfig`, `AnimatePresence`, shared `layoutId` pills, and tactile press states).
- `tailwindcss` (`4.3.3`, dev) — Utility-first CSS framework with `@theme inline` design token support.
- `@tailwindcss/turbopack` (`4.3.3`, dev) — Tailwind CSS integration for Next.js Turbopack.
- `typescript` (`^5`, dev) — Static type checking (`strict: true`).
- `eslint` (`^9`, dev) — JavaScript/TypeScript linter.
- `eslint-config-next` (`16.4.6`, dev) — Next.js official ESLint ruleset.
- `@types/node` (`^20`, dev) — TypeScript definitions for Node.js APIs.
- `@types/react` (`^19`, dev) — TypeScript definitions for React.
- `@types/react-dom` (`^19`, dev) — TypeScript definitions for React DOM.

## 8. Decisions log
- **Use Next.js 16 `src/proxy.ts` instead of `middleware.ts`** — Next.js `16.4.6` replaces `middleware.ts` with `proxy.ts` (`export async function proxy`). Using `src/proxy.ts` aligns with Next.js 16 and current `@supabase/ssr` docs. (2026-11-30)
- **Use `connection()` + `<Suspense>` in `/health` instead of `export const dynamic = "force-dynamic"`** — Next.js `16.4.6` has `cacheComponents` enabled in the default config, which rejects `export const dynamic = "force-dynamic"`. Calling `connection()` inside a `<Suspense>` boundary achieves request-time rendering cleanly. (2026-11-30)
- **Accessible 4.5:1 contrast tokens (`--color-accent-fill: #B85614`, `--color-accent-text: #B55312`, `--color-muted: #5D665D`)** — Measured WCAG contrast of `#788078` on `#FFF9F3` (`3.90:1`) and `#E7833D` vs `#FFF9F3` (`2.61:1`), both failing 4.5:1. Added darkened accessible text/fill tokens (`4.59:1`–`5.70:1`) while keeping `#E7833D` (`--color-deep-orange`) for non-text accents/borders. (2026-11-30)
- **Use email + password login on `/login` for now (spec override)** — User requested password-based login (`signInWithPassword`) instead of 6-digit OTP for now so pre-created Supabase test users can sign in directly without SMTP rate limits. (2026-11-30)
- **Switch app pages from server rendering to client rendering (spec override)** — User requested switching all pages to client rendering (`"use client"` + browser Supabase client queries protected by RLS), avoiding Next.js 16 Cache Components server streaming stalls while keeping `src/proxy.ts` and server-validated write actions. (2026-11-30)
- **Club admin assignment role-sync rule** — Adding a user as club admin promotes `student` to `club_admin`; removing them demotes `club_admin` back to `student` only if they administer no other clubs; `faculty` and `admin` roles are never altered. (2026-11-30)
- **Link safety verification layer (domain blocklist + URL shortener ban)** — Added client, server-action, and Postgres trigger checks blocking known adult/NSFW domains, adult TLDs (`.xxx`, `.porn`, `.sex`, `.adult`), and URL shorteners on `link_url` and inline URLs in post/research text, rather than a strict domain allowlist that would block legitimate project/campus links. (2026-12-02)
- **Motion system refinement (`motion` with `LazyMotion` + `reducedMotion="user"`)** — Integrated `motion` (`^14.14.0`) for compositor-friendly (`transform`/`opacity`) 120–240 ms micro-interactions, critically damped shared `layoutId` tab pills, and modal/popover exit animations while keeping `SPEC.md`'s no-glass / no-heavy-animation discipline and respecting `prefers-reduced-motion`. (2026-12-02)
- **Add Post Like/Unlike system (spec override)** — Implemented `post_likes`, `posts.like_count`, idempotent `like_post` / `unlike_post` RPCs, and `LikeButton` across all `PostCard` views per explicit user request, overriding `SPEC.md`'s out-of-scope "upvotes" item while keeping comments, search, and leaderboards out of scope. (2026-12-02)
- **Adopt dark emerald glass + light mode design system (spec update)** — Updated `SPEC.md` §Design from flat cream-only/no-glass to the dark-first emerald glass (`#17251f`) + warm cream light (`#f5eee5`) design system from `orange_frontend_preview (5).html`, with real-data `What's New` and `Discover` Home columns and a sidebar + floating mobile nav shell. (2026-12-03)
- **Remove separate Fun section/category from UI (spec update)** — Removed `Fun` from sidebar channels, Home filter chips, Create Post options, and Admin post filters so casual hangout posts use `Campus` (`CATEGORY_LABELS.fun` falls back to `"Campus"` for any historical DB rows). (2026-12-03)
- **Switch like UI icon to upvote (`ArrowBigUp`) with double-click upvote** — Replaced the heart icon in `LikeButton` and `Discover` with `ArrowBigUp` and added double-click/double-tap upvote + pop-up while keeping the underlying `post_likes` / `like_post` / `unlike_post` database contract intact. (2026-12-04)
- **Enable user profile pictures via `profiles.avatar_url` and Supabase Storage `avatars` bucket (spec update)** — Updated `SPEC.md` (`MVP features` #3 and `Data model` `profiles.avatar_url`, previously marked unused in MVP) to support persistent user profile picture upload, preview, replacement, and removal while keeping out-of-scope features such as comments unbuilt. (2026-12-06)
- **Centralized multi-preset Theme & Appearance system with independent Light/Dark preferences (spec update)** — Updated `SPEC.md` (`MVP features` #3, `Data model` `profiles`, and `Design`) to introduce `src/lib/themes/registry.ts` as the single theme registry (`Emerald Glass` default dark, `Obsidian Orange` high-contrast OLED dark, `Warm Cream` default light), per-user DB persistence (`theme_mode`, `dark_theme_id`, `light_theme_id` validated via slug format in SQL and allowlist in Server Actions so new themes require zero SQL migrations), and Profile theme browsing/live preview UI. (2026-12-06)

## 9. Known issues and follow-ups
- **`profiles.email` visibility**: `profiles_select_authenticated` allows any signed-in user to read all columns of `public.profiles`, including `email`. If stricter email privacy is desired later, restrict `email` to `auth.uid() = id` / admins via a view or column-level projection.
- **Delete-and-repost rate-limit edge case**: `posts_enforce_rate_limit` counts active rows in `public.posts` over the last hour; if a student deletes their own post, that slot frees up in the hourly count.

## 10. Ideas not built
- **Admin action audit log**: Recording who performed each admin moderation/role/club action and when (suggested in Step 13, intentionally not built).
- **Desktop sketch out-of-scope features (`Search`, `Follow`, `Comments`, `Interviews`, `Trending`)**: Shown visually in `docs/desktop_glass_mockup.html` to reflect the uploaded `FOR LAPTOPS` wireframe, but NOT built into the Next.js app (`Likes` implemented in Step 24; `Dark mode` + glass theme implemented in Step 25).

## 11. Chronological task log

### Step 0: project context files created
- **Date and time**: 2026-11-29 22:39 IST
- **Task / prompt**: Initialize ORANGE project context files (`SPEC.md`, `AGENTS.md`, `work_done.md`) and initialize git.
- **Summary**: Created the three foundational project documentation and governance files in the empty project root, initialized a local git repository, and made the initial commit. No application code was written.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/SPEC.md`
  - `/Users/aaryanvijay/Desktop/Orange/AGENTS.md`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**: None (documentation-only step; no code, routes, components, types, constants, or database objects created).
- **Why each change was made**:
  - `SPEC.md`: Captures the exact product and technical specification so every engineer and coding agent shares a single source of truth. Kept verbatim from the specification text rather than paraphrasing, to avoid losing constraints.
  - `AGENTS.md`: Establishes strict workflow, logging, security, git, and quality-gate rules for all future sessions.
  - `work_done.md`: Establishes the structured 11-section project registry and chronological log required by `AGENTS.md` so state is preserved across sessions without relying on conversation memory.
- **Verification**: Verified all three files exist on disk, contain the required sections and exact spec text, and verified `git status` and `git log -1` after committing.
- **Manual steps required**: None.
- **Known issues or follow-ups**: Quality gates (lint, type check, build) do not exist yet because no Next.js/TypeScript project has been scaffolded.

### Step 1: scaffold the ORANGE app
- **Date and time**: 2026-11-29 22:43 IST
- **Task / prompt**: Scaffold the ORANGE Next.js app in the project root, configure Inter font and SPEC.md colour tokens, create folder layout, replace homepage with brand palette preview, create `.env.example`, add `typecheck` script, rewrite `README.md`, and run lint/typecheck/build.
- **Summary**: Scaffolded Next.js `16.4.6` (`react@19.3.0`, `tailwindcss@4.3.3`) into a temporary subfolder `tmp-next` to protect existing root context files (`SPEC.md`, `AGENTS.md`, `work_done.md`, `.git`), moved all app files to the project root, and removed `tmp-next`. Configured `Inter` via `next/font/google`, defined all 9 SPEC.md colours as CSS variables and Tailwind v4 `@theme inline` tokens in `globals.css`, created the required folder layout with one-line `README.md` files, replaced the default homepage with an ORANGE theme preview, removed unused default SVG assets, added `.env.example` with `!.env.example` in `.gitignore`, added `typecheck` to `package.json`, and rewrote `README.md`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/.env.example`
  - `/Users/aaryanvijay/Desktop/Orange/.gitignore`
  - `/Users/aaryanvijay/Desktop/Orange/README.md`
  - `/Users/aaryanvijay/Desktop/Orange/eslint.config.mjs`
  - `/Users/aaryanvijay/Desktop/Orange/next-env.d.ts` (gitignored)
  - `/Users/aaryanvijay/Desktop/Orange/next.config.ts`
  - `/Users/aaryanvijay/Desktop/Orange/package-lock.json`
  - `/Users/aaryanvijay/Desktop/Orange/package.json`
  - `/Users/aaryanvijay/Desktop/Orange/tsconfig.json`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/favicon.ico`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/README.md`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/README.md`
  - `/Users/aaryanvijay/Desktop/Orange/src/types/README.md`
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/README.md`
  - `/Users/aaryanvijay/Desktop/Orange/docs/README.md`
- **Files deleted (temporary or unused default assets)**:
  - `/Users/aaryanvijay/Desktop/Orange/tmp-next/AGENTS.md` (auto-generated by `create-next-app`, discarded to preserve project `AGENTS.md`)
  - `/Users/aaryanvijay/Desktop/Orange/public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` (unused Next.js starter assets)
- **Objects / symbols / DB items created or changed**:
  - `RootLayout` & `metadata` in `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx` — Loads `Inter` via `next/font/google` (`--font-inter`) and applies `bg-cream text-ink font-sans` globally.
  - CSS variables & `@theme inline` tokens in `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css` — Defines `--color-cream`, `--color-peach`, `--color-orange`, `--color-deep-orange`, `--color-green`, `--color-dark-green`, `--color-ink`, `--color-muted`, `--color-line`, and `--font-sans`.
  - `Home` & `BRAND_SWATCHES` in `/Users/aaryanvijay/Desktop/Orange/src/app/page.tsx` — Minimal placeholder homepage rendering the ORANGE title and all 9 brand colour swatches.
  - `typecheck` script in `/Users/aaryanvijay/Desktop/Orange/package.json` — Runs `tsc --noEmit`.
- **Why each change was made**:
  - Scaffolded into `tmp-next` (instead of `_tmp_next`, which npm rejected due to leading underscore, or directly in `.`, which `create-next-app` refuses on non-empty directories) so `SPEC.md`, `AGENTS.md`, `work_done.md`, and `.git` could never be overwritten.
  - Used CSS variables + Tailwind v4 `@theme inline` in `globals.css` rather than a legacy `tailwind.config.ts` because Tailwind `4.3.3` uses CSS-first `@theme` configuration natively.
  - Added `!.env.example` to `.gitignore` instead of leaving `.env*` alone so `.env.example` can be committed while `.env.local` and all other `.env*` files stay ignored.
- **Verification**:
  - `git check-ignore -v .env .env.local .env.production .env.example` confirmed `.env`, `.env.local`, and `.env.production` are ignored and `.env.example` is tracked.
  - `npm run lint` (`eslint`): passed (exit code 0).
  - `npm run typecheck` (`tsc --noEmit`): passed (exit code 0).
  - `npm run build` (`next build`, Next.js 16.4.6 Turbopack): passed (exit code 0, static routes `/` and `/_not-found` generated).
- **Manual steps required**: None yet (`.env.local` values will be needed when Supabase is connected in a later step).
- **Known issues or follow-ups**: None.

### Step 2: supabase connection
- **Date and time**: 2026-11-30 00:16 IST
- **Task / prompt**: Connect the ORANGE app to Supabase (Part A manual setup instructions + Part B client/server/proxy helpers and temporary `/health` page).
- **Summary**: Provided click-by-click Supabase setup instructions (Part A); after user confirmed setup of Supabase project, 6 test users, and `.env.local`, installed `@supabase/supabase-js` (`^2.119.2`) and `@supabase/ssr` (`^0.12.7`), created browser/server/proxy Supabase helpers, added Next.js 16 `src/proxy.ts` to refresh sessions and redirect unauthenticated users to `/login` on all routes except `/login` and static assets, and added a temporary `/health` page (`TEMPORARY`, to be deleted in step 16) that checks Supabase reachability and displays only `OK` or `failed`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/env.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/client.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/server.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/proxy.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/proxy.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/health/page.tsx` (**TEMPORARY**, to be deleted in step 16)
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/package.json` (added `@supabase/supabase-js` and `@supabase/ssr`)
  - `/Users/aaryanvijay/Desktop/Orange/package-lock.json`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `getSupabaseEnv` in `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/env.ts` — Validates presence of `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` without exposing values.
  - `createClient` in `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/client.ts` — Creates browser Supabase client via `createBrowserClient`.
  - `createClient` in `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/server.ts` — Creates server Supabase client via `createServerClient` wired to Next.js `cookies()`.
  - `updateSession` in `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/proxy.ts` — Refreshes auth session via `supabase.auth.getUser()` and redirects unauthenticated requests to `/login`.
  - `proxy` & `config` in `/Users/aaryanvijay/Desktop/Orange/src/proxy.ts` — Next.js 16 proxy entrypoint delegating to `updateSession` while excluding static assets.
  - `HealthPage`, `HealthStatus`, & `checkSupabaseReachability` in `/Users/aaryanvijay/Desktop/Orange/src/app/health/page.tsx` — **TEMPORARY** (delete in step 16) server component checking `/auth/v1/health` and rendering only `OK` or `failed`.
- **Why each change was made**:
  - Used `src/proxy.ts` instead of `middleware.ts` because Next.js `16.4.6` uses the `proxy.ts` convention for request interception and session refresh.
  - Centralized env validation in `getSupabaseEnv()` instead of repeating `!` non-null assertions across 3 files, keeping static `process.env.NEXT_PUBLIC_*` reads compatible with Next.js client bundling.
  - Used `connection()` + `<Suspense>` in `/health` instead of `export const dynamic = "force-dynamic"` because `cacheComponents` is enabled in Next.js 16's config.
  - `/health` queries Supabase's `/auth/v1/health` endpoint with `apikey` rather than `auth.getSession()` (which only reads local cookies) so it genuinely verifies network reachability without requiring any database tables yet.
- **Verification**:
  - `npm run lint` (`eslint`): passed (exit code 0).
  - `npm run typecheck` (`tsc --noEmit`): passed (exit code 0).
  - `npm run build` (`next build`, Next.js 16.4.6 Turbopack): passed (exit code 0; `/`, `/_not-found`, `◐ /health`, and `ƒ Proxy (Middleware)` built).
  - Note: `/health` was not visited in a running dev server during this step because unauthenticated requests are redirected to `/login` (which will be built in a later step).
- **Manual steps required**: Custom SMTP configuration in Supabase remains `PENDING MANUAL` before production launch (deferred by user).
- **Known issues or follow-ups**: Delete `/Users/aaryanvijay/Desktop/Orange/src/app/health/page.tsx` in step 16. `/login` route does not exist yet (expected until the auth UI step).

### Step 3: database migrations
- **Date and time**: 2026-11-30 00:21 IST
- **Task / prompt**: Write numbered SQL migration files (`0001`–`0004`), development-only `supabase/seed.sql`, and `docs/DATABASE.md` implementing `SPEC.md` Data model, Roles, Permissions, Post rules, and Limits.
- **Summary**: Created 4 numbered SQL migrations covering all 6 tables with explicit `ON DELETE` FKs and feed indexes, `SECURITY DEFINER` helpers, domain-gated signup (`zenithschool.ai`), self-role/last-admin/immutable-field protection, faculty/admin-exempt post rate limiting, retraction body/image blanking, full RLS policies on all 6 tables, and the `post-images` storage bucket with `<auth.uid()>/` folder-scoped policies. Added development-only `supabase/seed.sql` and `docs/DATABASE.md` with plain-language rationale and a role-based manual test checklist.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0001_schema.sql`
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0002_functions_and_triggers.sql`
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0003_rls_policies.sql`
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0004_storage.sql`
  - `/Users/aaryanvijay/Desktop/Orange/supabase/seed.sql`
  - `/Users/aaryanvijay/Desktop/Orange/docs/DATABASE.md`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md` (updated File map, Database objects registry, Manual setup checklist, Known issues, and Chronological task log)
- **Objects / symbols / DB items created or changed**: All 6 tables (`profiles`, `clubs`, `club_admins`, `posts`, `reports`, `research_papers`), 4 indexes, 7 functions & 5 triggers, 19 table RLS policies, and the `post-images` bucket + 4 `storage.objects` policies (listed in Section 4 Database objects registry).
- **Why each change was made**:
  - `current_user_role()` and `is_club_admin()` use `SECURITY DEFINER` with `SET search_path = public` so RLS policies never recurse on `profiles` and `as_club` always checks `club_admins` rather than `profiles.role`.
  - `prevent_self_role_change` allows `auth.uid() IS NULL` for SQL Editor administration while blocking non-admins and self-role changes by admins; `prevent_last_admin_removal` prevents locking out the platform.
  - Non-admins have no `UPDATE` policy on `posts` because post editing after publishing is out of scope; `handle_post_retraction` guarantees retracted posts blank `body` and `image_url`.
  - `enforce_post_rate_limit` exempts `faculty` and `admin` so official announcements are never throttled.
- **Verification**: Reviewed all SQL files for syntax, constraint alignment with `SPEC.md`, and policy non-recursion. Quality gates (`npm run lint`, `npm run typecheck`, `npm run build`) run after edits. Not executed against remote Supabase (user will run migrations manually in the SQL Editor).
- **Manual steps required**: Run `0001_schema.sql`, `0002_functions_and_triggers.sql`, `0003_rls_policies.sql`, and `0004_storage.sql` in exact order in Supabase SQL Editor (and optionally `supabase/seed.sql` in dev).
- **Known issues or follow-ups**: `profiles.email` is readable by all signed-in users under `profiles_select_authenticated` (logged in Section 9).

### Step 4: security review
- **Date and time**: 2026-11-30 00:26 IST
- **Task / prompt**: Adversarial security review of the database migrations (`0001`–`0004`) as a hostile student, fix every gap in a new migration file, and document results in `docs/SECURITY_REVIEW.md`.
- **Summary**: Audited all 15 attack vectors against `0001`–`0004` without modifying previously created migrations. Found and fixed 3 gaps in a new migration `0005_security_hardening.sql`: (1) prevented bypassing the 10-posts/hour rate limit via client-supplied past `created_at` timestamps, (2) prevented students from inserting `category = 'official'` or pre-`retracted`/`hidden` posts on `INSERT`, and (3) restricted reports to `live` posts. Documented every attack, blocking constraint/policy, manual browser-console test, and fix in `docs/SECURITY_REVIEW.md`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0005_security_hardening.sql`
  - `/Users/aaryanvijay/Desktop/Orange/docs/SECURITY_REVIEW.md`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md` (updated File map, Database objects registry, Manual setup checklist, Known issues, and Chronological task log)
- **Objects / symbols / DB items created or changed**:
  - `public.force_server_created_at()`, `posts_force_created_at`, `reports_force_created_at` in `0005_security_hardening.sql` — Overwrites client-supplied `created_at` with `now()`.
  - `posts_insert_authenticated` in `0005_security_hardening.sql` — Enforces `status = 'live'` and restricts `category = 'official'` to `faculty`/`admin`.
  - `reports_insert_authenticated` in `0005_security_hardening.sql` — Restricts reporting to `live` posts.
- **Why each change was made**:
  - Added a new migration `0005_security_hardening.sql` rather than editing `0001`–`0004` to strictly obey the convention never to modify existing migrations.
  - Forcing `created_at := now()` in a `BEFORE INSERT` trigger is simpler and harder to bypass than a `CHECK` constraint comparing `created_at` to `now()`.
- **Verification**: Audited all SQL definitions and RLS policies against all 15 attack vectors; ran `npm run lint`, `npm run typecheck`, and `npm run build` after edits. Not executed against remote Supabase (pending manual SQL Editor run).
- **Manual steps required**: Run `0001` through `0005` in exact order in Supabase SQL Editor.
- **Known issues or follow-ups**: Delete-and-repost rate-limit edge case and `profiles.email` visibility logged in Section 9.

### Step 5: auth and onboarding
- **Date and time**: 2026-11-30 00:29 IST
- **Task / prompt**: Build `/login` (two-stage email OTP), server profile helper + `Profile`/`Role` types, onboarding guard across protected routes, `/onboarding`, draft `/rules`, and `signOut` action (without building the navigation bar yet).
- **Summary**: Implemented passwordless 6-digit email OTP login on `/login` restricted to `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN` with a 60-second resend cooldown, "Use a different email", plain-language error mapping, and loading states on all buttons. Added `Role` and `Profile` types, server profile helpers (`getCurrentProfile`, `isOnboardingComplete`, `requireOnboardedProfile`), proxy-level onboarding enforcement in `updateSession`, `/onboarding` form and `completeOnboarding` server action, draft `/rules` page, and `signOut` server action wired to the placeholder homepage and onboarding header.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/constants.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/profile.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/login/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/login/login-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/onboarding-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/rules/page.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/supabase/proxy.ts` (added onboarding guard & cookie-preserving redirects)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/page.tsx` (added `requireOnboardedProfile()` + `signOut` button)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `Role`, `Profile` (`src/types/database.ts`) — TypeScript definitions for user roles and `profiles` rows.
  - `INTEREST_OPTIONS`, `InterestOption`, `getAllowedEmailDomain`, `isAllowedCollegeEmail` (`src/lib/constants.ts`) — Single-source college domain validation and fixed interest tag list.
  - `getCurrentProfile`, `isOnboardingComplete`, `requireOnboardedProfile` (`src/lib/auth/profile.ts`) — Server-side profile loader and onboarding guard.
  - `signOut` (`src/lib/auth/actions.ts`) — Server action signing out and redirecting to `/login`.
  - `LoginPage`, `LoginForm`, `mapAuthError` (`src/app/login/`) — Two-stage OTP login UI and error mapper.
  - `OnboardingPage`, `OnboardingContent`, `OnboardingForm`, `completeOnboarding` (`src/app/onboarding/`) — Onboarding form and validated profile update action.
  - `RulesPage`, `DRAFT_RULES` (`src/app/rules/page.tsx`) — Draft community guidelines page.
  - `updateSession`, `redirectWithCookies` (`src/lib/supabase/proxy.ts`) — Enforces `/login` for signed-out users and `/onboarding` for users missing `full_name` or `rules_accepted_at`.
- **Why each change was made**:
  - Enforced the onboarding check in `src/lib/supabase/proxy.ts` (in addition to `requireOnboardedProfile()` on pages) so every protected route redirects un-onboarded users consistently without duplicating checks on every future page.
  - Kept domain validation in `src/lib/constants.ts` reading `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN` once so the domain is never hardcoded in multiple places in app code.
  - Left the navigation bar unbuilt as instructed.
- **Verification**:
  - `npm run lint` (`eslint`): passed (exit code 0).
  - `npm run typecheck` (`tsc --noEmit`): passed (exit code 0).
  - `npm run build` (`next build`, Next.js 16.4.6 Turbopack): passed (exit code 0).
  - End-to-end browser OTP flow was not executed live (requires running migrations `0001`–`0005` in Supabase SQL Editor first).
- **Manual steps required**: Review and approve the draft community rules on `/rules` (`src/app/rules/page.tsx`), and ensure migrations `0001`–`0005` are applied in Supabase.
- **Known issues or follow-ups**: None.

### Step 6: layout and ui kit
- **Date and time**: 2026-11-30 00:34 IST
- **Task / prompt**: Build the signed-in app shell (desktop top bar + mobile bottom nav), shared UI component library, app-level `loading.tsx` & `error.tsx`, WCAG 4.5:1 contrast fixes, and temporary `/ui-kit` page.
- **Summary**: Installed `lucide-react` (`^1.84.0`) for icons, created the `(app)` route-group layout (`src/app/(app)/layout.tsx`) and `AppShell` (`src/components/shell/app-shell.tsx`) excluding `/login`, `/onboarding`, and `/rules`, built 11 shared UI components in `src/components/ui/`, added app-level `loading.tsx` and `error.tsx`, audited and fixed WCAG 4.5:1 text contrast failures (`--color-muted: #5D665D`, `--color-accent-fill: #B85614`, `--color-accent-text: #B55312`), and added a temporary `/ui-kit` page (`TEMPORARY`, to be deleted in step 16).
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/index.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/avatar.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/badge.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/button.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/dialog.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/empty-state.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/error-state.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/select.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/skeleton.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/text-field.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/toast.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx` (moved from `src/app/page.tsx`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/ui-kit/page.tsx` (**TEMPORARY**, to be deleted in step 16)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/loading.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/error.tsx`
- **Files modified / deleted**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css` (added accessible 4.5:1 tokens & global `:focus-visible` ring)
  - `/Users/aaryanvijay/Desktop/Orange/package.json`, `package-lock.json` (added `lucide-react`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
  - Deleted `/Users/aaryanvijay/Desktop/Orange/src/app/page.tsx` (moved into `(app)` route group)
- **Objects / symbols / DB items created or changed**:
  - `AppShell` (`profile`, `children`) — Signed-in shell with desktop top bar (`Home`, `Clubs`, `Research`, admin-only `Admin`, static `0` bell, avatar dropdown with `Profile`/`Rules`/`Logout`) and mobile bottom nav (`Home`, `Clubs`, larger centre `Create`, `Research`, `Profile`, 44px+ targets, `pb-24` clearance).
  - `Button` (`variant?: 'primary'|'secondary'|'danger'`, `isLoading?`, `children`, `...buttonProps`) — Accessible 44px+ button with loading spinner.
  - `Card` (`variant?: 'default'|'official'|'fun'`, `children`, `...divProps`) — Soft rounded card container.
  - `Badge` (`variant?: 'official'|'club'|'faculty'|'admin'|'retracted'|'role'|'neutral'`, `children`, `className?`) — Status and role pill.
  - `Avatar` (`name`, `size?: 'sm'|'md'|'lg'`, `className?`) & `getInitials(name)` — Initials circle.
  - `Skeleton` (`className?`) — Pulse loading placeholder.
  - `EmptyState` (`title`, `description?`, `actionLabel?`, `actionHref?`, `onAction?`, `icon?`) — Empty state with next action.
  - `ErrorState` (`title?`, `message?`, `onRetry?`, `retryLabel?`) — Friendly error state with retry button.
  - `Dialog` (`open`, `onClose`, `title`, `description?`, `children`) — Modal dialog with Escape & backdrop close.
  - `ToastProvider` (`children`) & `useToast()` (`showToast(message, variant?)`) — Transient toast notifications.
  - `TextField` (`label`, `helperText?`, `error?`, `...inputProps`) — Labeled input with error/helper text.
  - `Select` (`label`, `options`, `helperText?`, `error?`, `...selectProps`) — Labeled select dropdown.
  - `AppLayout`, `HomePage`, `UiKitPage`, `Loading`, `GlobalError` — Route-group layout, home placeholder, temporary UI kit showcase, app loading skeleton, and error boundary.
- **Why each change was made**:
  - Used a Next.js `(app)` route group so all signed-in pages share `AppShell` without affecting URLs and without rendering navigation on `/login`, `/onboarding`, or `/rules`.
  - Installed `lucide-react` for crisp, accessible icons in nav and UI states instead of hand-coding raw SVG paths.
  - Added `--color-accent-fill` (`#B85614`), `--color-accent-text` (`#B55312`), and `--color-muted` (`#5D665D`) because `#E7833D` and `#788078` failed 4.5:1 WCAG contrast on `#FFF9F3`.
- **Verification**:
  - Checked WCAG contrast ratios with Node luminance script (`ink` on `cream`: `10.14`, `dark-green` on `cream`: `6.22`, `#5D665D` on `cream`: `5.70`, `#B85614` with `cream`: `4.59`).
  - `npm run lint`, `npm run typecheck`, `npm run build`: all passed (exit code 0).
- **Manual steps required**: None for this step.
- **Known issues or follow-ups**: Delete `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/ui-kit/page.tsx` in step 16.

### Step 6b: switch /login to email and password
- **Date and time**: 2026-11-30 00:38 IST
- **Task / prompt**: Switch `/login` from 6-digit OTP to email + password sign-in for now.
- **Summary**: Updated `src/app/login/login-form.tsx` and `src/app/login/page.tsx` to use `supabase.auth.signInWithPassword({ email, password })` while keeping the `@zenithschool.ai` domain check (`isAllowedCollegeEmail`), plain-language error mapping, and loading state. Recorded this spec override in Section 8 Decisions log.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/login/login-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/login/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `LoginForm`, `mapAuthError` (`src/app/login/login-form.tsx`) — Email + password sign-in form with domain validation and loading state.
- **Why each change was made**: User requested password login for now so pre-created Supabase users can sign in directly without hitting built-in email OTP limits.
- **Verification**: `npm run lint`, `npm run typecheck`, `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: Restore or add 6-digit OTP flow later if returning to the original `SPEC.md` passwordless requirement.

### Step 7: home feed
- **Date and time**: 2026-11-30 00:42 IST
- **Task / prompt**: Build `PostCard`, Home feed (Official strip, category filter chips, 20-post pagination, skeleton/empty/error states), `/profile` post list, and extend `supabase/seed.sql` with sample posts.
- **Summary**: Added `PostVisibility`, `PostCategory`, `PostStatus`, and `PostWithRelations` types; built `PostCard` (`src/components/posts/post-card.tsx`) rendering plain-text content, club/role/official/retracted badges, relative + full official timestamps, read-more toggle, aspect-reserved image, and safe external link; built `getHomeFeedPosts`, `getOfficialStripPosts`, and `getUserPosts` server queries; implemented the Home feed (`src/app/(app)/page.tsx`) with Official strip, URL-param category chips, and `Load more` pagination (`loadMoreHomePosts`); built `/profile` (`src/app/(app)/profile/page.tsx`); and extended `supabase/seed.sql` with 6 sample posts covering every visibility/status case.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/format.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/queries.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/home-feed-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts` (added `PostVisibility`, `PostCategory`, `PostStatus`, `PostAuthorSummary`, `PostClubSummary`, `PostWithRelations`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx` (replaced placeholder with Home feed + Official strip + category chips)
  - `/Users/aaryanvijay/Desktop/Orange/supabase/seed.sql` (added 6 sample posts with `YOUR_USER_ID_HERE` placeholder)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `PostCard` (`src/components/posts/post-card.tsx`) — Plain-text post card with official tint, club/role/retracted badges, read-more toggle, aspect-reserved image, and safe link.
  - `HomeFeedClient` (`src/components/posts/home-feed-client.tsx`) & `loadMoreHomePosts` (`src/app/(app)/actions.ts`) — 20-post `Load more` pagination, empty, and error states.
  - `getHomeFeedPosts`, `getOfficialStripPosts`, `getUserPosts` (`src/lib/posts/queries.ts`) — Feed queries matching `SPEC.md` Feed rules.
  - `HomePage` (`src/app/(app)/page.tsx`) & `ProfilePage` (`src/app/(app)/profile/page.tsx`) — Home feed and user profile with own posts.
- **Why each change was made**:
  - Used URL search params (`/?category=...`) for category filtering so filtered views are shareable and server-rendered.
  - Used `aspect-[16/10]` wrapper around `<img>` to prevent layout shift without requiring remote domain allowlisting in `next.config.ts`.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: Replace `YOUR_USER_ID_HERE` in `supabase/seed.sql` with your `auth.users` UUID before running `seed.sql` in the Supabase SQL Editor.
- **Known issues or follow-ups**: None.

### Fix: onboarding prerender current-time warning
- **Date and time**: 2026-11-30 00:44 IST
- **Task / prompt**: Fix Next.js `"blocking-prerender-current-time"` warning on `/onboarding` (`<OnboardingContent />` in `src/app/onboarding/page.tsx:61`).
- **Summary**: Added `await connection()` at the top of `OnboardingContent` in `src/app/onboarding/page.tsx` so Next.js 16 Cache Components treats the request-scoped auth/profile check as dynamic instead of flagging internal `Date.now()` / `new Date()` calls inside `@supabase/ssr` / `@supabase/auth-js` during prerender validation.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `OnboardingContent` (`src/app/onboarding/page.tsx`) — Calls `await connection()` before `getCurrentProfile()`.
- **Why each change was made**: With Next.js 16 `cacheComponents` enabled, `getCurrentProfile()` invokes `supabase.auth.getUser()`, which internally reads the current time (`Date.now()`) for token expiry checks. Calling `await connection()` first opts `OnboardingContent` into request-time rendering without changing `next.config.ts`.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.

### Step 8: create post
- **Date and time**: 2026-11-30 00:49 IST
- **Task / prompt**: Build `/create` (destination picker, club preselection, role-gated Official/Pin, `club_admins`-gated `Post as the club`, live counters, http/https + YouTube/Drive link preview, browser image compression + upload, server-side validation), post deletion on `PostCard`, and Create nav link.
- **Summary**: Implemented `/create` (`src/app/(app)/create/page.tsx`, `create-post-form.tsx`, `actions.ts`) with full client and server validation matching `SPEC.md` Post rules and Limits; added browser-side `<canvas>` compression (`<= 1 MB`, `<= 1600 px`) uploading to `post-images/<userId>/...`; added `deletePost` with confirmation `Dialog` on `PostCard` (no editing); and added a desktop `Create` button in `AppShell`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/image.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/validation.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/clubs/queries.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/page.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (added owner menu, delete confirmation `Dialog`, `deletePost` call)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/home-feed-client.tsx` (passed `currentUserId` and `onDeleted` handler)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx` (passed `currentUserId`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx` (passed `currentUserId`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx` (added desktop `Create` link)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `validateImageFile`, `compressImageInBrowser` (`src/lib/posts/image.ts`) — Validates PNG/JPEG/WebP and compresses to `<= 1 MB`, `<= 1600 px`.
  - `validateHttpUrl`, `isVideoShareLink` (`src/lib/posts/validation.ts`) — Validates `http://`/`https://` URLs and detects YouTube/Drive links.
  - `getAllClubs`, `getAdministeredClubIds` (`src/lib/clubs/queries.ts`) — Loads clubs and `club_admins` rows for the current user.
  - `createPost`, `deletePost`, `mapPostInsertError` (`src/app/(app)/create/actions.ts`) — Server-validated post creation and owner deletion.
  - `CreatePostForm`, `CreatePostPage` (`src/app/(app)/create/`) — Destination/club preselection, role/club-admin options, image preview/remove, and loading states.
  - `PostCard` (`src/components/posts/post-card.tsx`) — Added `currentUserId`, `onDeleted`, delete menu, and confirmation `Dialog`.
- **Why each change was made**:
  - Used native `<canvas>` compression in `src/lib/posts/image.ts` instead of adding a third-party compression package to keep dependencies minimal.
  - Uploaded images directly from the browser to Supabase Storage (`post-images/<userId>/...`) and validated the resulting URL prefix in `createPost` so large files don't pass through Next.js Server Action body limits.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.

### Fix: defer signed-in server components to request time
- **Date and time**: 2026-11-30 00:46 IST
- **Task / prompt**: Fix blank screen stuck on loading skeleton on signed-in routes.
- **Summary**: Added `await connection()` to `SignedInShell`, `HomeFeedContent`, and `ProfileContent` so Next.js 16 Cache Components defers `requireOnboardedProfile()` (which calls `supabase.auth.getUser()` and reads `Date.now()`) cleanly to request time instead of stalling on the `<Suspense>` loading skeleton during dev prerender checks.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `SignedInShell`, `HomeFeedContent`, `ProfileContent` — Added `await connection()` before `requireOnboardedProfile()`.
- **Why each change was made**: Same Cache Components root cause as the `/onboarding` fix—`supabase.auth.getUser()` reads `Date.now()` internally, so calling `await connection()` first prevents prerender stalls in dev mode without altering `next.config.ts`.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.

### Step 8: create post
- **Date and time**: 2026-11-30 00:49 IST
- **Task / prompt**: Build `/create` (destination picker, club preselection, role-gated Official/Pin, `club_admins`-gated `Post as the club`, live counters, http/https + YouTube/Drive link preview, browser image compression + upload, server-side validation), post deletion on `PostCard`, and Create nav link.
- **Summary**: Implemented `/create` (`src/app/(app)/create/page.tsx`, `create-post-form.tsx`, `actions.ts`) with full client and server validation matching `SPEC.md` Post rules and Limits; added browser-side `<canvas>` compression (`<= 1 MB`, `<= 1600 px`) uploading to `post-images/<userId>/...`; added `deletePost` with confirmation `Dialog` on `PostCard` (no editing); and added a desktop `Create` button in `AppShell`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/image.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/validation.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/clubs/queries.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/page.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (added owner menu, delete confirmation `Dialog`, `deletePost` call)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/home-feed-client.tsx` (passed `currentUserId` and `onDeleted` handler)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx` (passed `currentUserId`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx` (passed `currentUserId`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx` (added desktop `Create` link)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `validateImageFile`, `compressImageInBrowser` (`src/lib/posts/image.ts`) — Validates PNG/JPEG/WebP and compresses to `<= 1 MB`, `<= 1600 px`.
  - `validateHttpUrl`, `isVideoShareLink` (`src/lib/posts/validation.ts`) — Validates `http://`/`https://` URLs and detects YouTube/Drive links.
  - `getAllClubs`, `getAdministeredClubIds` (`src/lib/clubs/queries.ts`) — Loads clubs and `club_admins` rows for the current user.
  - `createPost`, `deletePost`, `mapPostInsertError` (`src/app/(app)/create/actions.ts`) — Server-validated post creation and owner deletion.
  - `CreatePostForm`, `CreatePostPage` (`src/app/(app)/create/`) — Destination/club preselection, role/club-admin options, image preview/remove, and loading states.
  - `PostCard` (`src/components/posts/post-card.tsx`) — Added `currentUserId`, `onDeleted`, delete menu, and confirmation `Dialog`.
- **Why each change was made**:
  - Used native `<canvas>` compression in `src/lib/posts/image.ts` instead of adding a third-party compression package to keep dependencies minimal.
  - Uploaded images directly from the browser to Supabase Storage (`post-images/<userId>/...`) and validated the resulting URL prefix in `createPost` so large files don't pass through Next.js Server Action body limits.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 9: clubs
- **Date and time**: 2026-11-30 00:51 IST
- **Task / prompt**: Build `/clubs` directory, `/clubs/[slug]` club feed page with `Run by` admins and preselected post creation, link `as_club` posts on `PostCard` to the club page, and document feed visibility rules in `docs/FEATURES.md`.
- **Summary**: Built `/clubs` (`src/app/(app)/clubs/page.tsx`) listing all clubs as cards with loading skeleton and empty state; built `/clubs/[slug]` (`src/app/(app)/clubs/[slug]/page.tsx`, `actions.ts`, `not-found.tsx`, `ClubFeedClient`) showing club header, `Run by` admin names, `'Post in this club'` link to `/create?visibility=club&club=<slug>`, and paginated club posts (`visibility in ('club', 'both')`, pinned first, newest first); linked `as_club` posts on `PostCard` to `/clubs/[slug]`; and added `docs/FEATURES.md`. Built no join buttons or memberships.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/not-found.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/club-feed-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/docs/FEATURES.md`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/clubs/queries.ts` (added `ClubListItem`, `ClubWithAdmins`, `getClubBySlugWithAdmins`, and `description`/`created_at` in `getAllClubs`)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/queries.ts` (added `getClubFeedPosts`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (linked `as_club` club name + `Club` badge to `/clubs/[slug]`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `ClubsPage`, `ClubsListContent` (`src/app/(app)/clubs/page.tsx`) — Clubs directory cards with skeleton and empty state.
  - `ClubDetailPage`, `ClubDetailContent`, `ClubNotFound`, `loadMoreClubPosts` (`src/app/(app)/clubs/[slug]/`) — Club header, `Run by` admins, preselected `/create` link, paginated club feed, and 404 page.
  - `ClubFeedClient` (`src/components/posts/club-feed-client.tsx`) — Client pagination, empty, and error states for club feeds.
  - `getClubBySlugWithAdmins`, `getClubFeedPosts` (`src/lib/clubs/queries.ts`, `src/lib/posts/queries.ts`) — Server queries for club details/admins and `club | both` posts.
- **Why each change was made**:
  - Used `notFound()` in `/clubs/[slug]` so unknown club slugs render a dedicated `not-found.tsx` instead of an empty feed.
  - Reused `PostCard` and the same 20-post `Load more` pattern as the home feed for consistent UX.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 10: official posts and notifications
- **Date and time**: 2026-11-30 00:53 IST
- **Task / prompt**: Finish the official-post experience, wire the server-computed notification bell badge (`0` hidden, `9+` cap), build `/notifications`, and document the count-query design in `docs/FEATURES.md`.
- **Summary**: Updated `PostCard` so official posts always show the publisher's name and role (`Faculty`/`Admin`) plus full date/time, tinted background, and Official badge; added `getUnreadOfficialCount`, `getOfficialNotifications`, and `markOfficialNotificationsSeen` in `src/lib/posts/notifications.ts`; wired the live unseen count into `(app)/layout.tsx` and `AppShell` (hiding at `0`, showing `9+` for 10+); built `/notifications` with `New` + 10 previous official posts, skeleton, and empty state; and documented the watermark + count-query design in `docs/FEATURES.md`. Added no email or push notifications.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/notifications.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/notifications/page.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (ensured `is_official` posts always show publisher name & role)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx` (computed `unreadOfficialCount` on server)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx` (rendered dynamic bell badge, hidden at `0`, `9+` at `>= 10`, cleared while on `/notifications`)
  - `/Users/aaryanvijay/Desktop/Orange/docs/FEATURES.md` (documented unseen official count & why a count query is used instead of a notifications table)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `getUnreadOfficialCount`, `getOfficialNotifications`, `markOfficialNotificationsSeen` (`src/lib/posts/notifications.ts`) — Unseen official count query, sectioned notification feed, and `last_seen_official_at` reset.
  - `NotificationsPage`, `NotificationsContent` (`src/app/(app)/notifications/page.tsx`) — Notifications route with skeleton, empty state, and `New` badges.
  - `AppShell` (`unreadOfficialCount` prop) & `SignedInShell` (`src/app/(app)/layout.tsx`) — Server-driven notification bell badge.
- **Why each change was made**:
  - Used a single `last_seen_official_at` timestamp + `HEAD` count query instead of a `notifications` table so broadcasting official announcements requires zero per-user fan-out writes.
  - Reset `last_seen_official_at` after fetching `getOfficialNotifications` in `/notifications` so the `New` section reflects what was unseen before opening the page.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 11: reporting
- **Date and time**: 2026-11-30 00:54 IST
- **Task / prompt**: Build post reporting (`Report` menu item on non-owner posts, reason + optional note dialog, server-side validation, graceful duplicate-report message, success toast, and easy-to-find Report button on `Fun` posts).
- **Summary**: Created `submitReport` server action in `src/lib/posts/report-actions.ts` validating `reason` against the 5 fixed categories and optional `note` (`<= 350` chars), mapping Postgres unique violations (`23505`) to `'You already reported this post'`. Updated `PostCard` with a `Report` item in the `...` menu (hidden for own posts), a direct `Report` footer button on `fun` posts, and a report `Dialog` showing `'Thanks, we will review it.'` on success.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/report-actions.ts`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (added `Report` menu item, `Fun` category Report button, and report `Dialog`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `REPORT_REASONS`, `ReportReason`, `submitReport` (`src/lib/posts/report-actions.ts`) — Validates and inserts post reports with friendly duplicate handling.
  - `PostCard` (`src/components/posts/post-card.tsx`) — Added `Report` trigger and modal form.
- **Why each change was made**:
  - Combined `reason` and optional `note` into `reports.reason` (within the 500-char DB constraint) rather than adding a new column so the schema in `0001_schema.sql` stays unchanged.
  - Mapped Postgres `23505` unique violation to `'You already reported this post'` so raw database errors are never surfaced.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 11b: switch to client rendering
- **Date and time**: 2026-11-30 00:58 IST
- **Task / prompt**: Switch all pages from server rendering to client rendering.
- **Summary**: Created `src/lib/posts/client-queries.ts` and `src/lib/auth/onboarding-check.ts`, and converted `src/app/(app)/layout.tsx`, `src/app/onboarding/page.tsx`, `src/app/(app)/page.tsx`, `src/app/(app)/profile/page.tsx`, `src/app/(app)/create/page.tsx`, `src/app/(app)/clubs/page.tsx`, `src/app/(app)/clubs/[slug]/page.tsx`, and `src/app/(app)/notifications/page.tsx` to `"use client"` components fetching data via the browser Supabase client (`createClient()`). Logged this `SPEC.md` Engineering conventions override in Section 8 Decisions log.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/onboarding-check.ts`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/notifications/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `fetchCurrentProfileClient`, `fetchUnreadOfficialCountClient`, `fetchOfficialStripClient`, `fetchHomeFeedClient`, `fetchUserPostsClient`, `fetchAllClubsClient`, `fetchAdministeredClubIdsClient`, `fetchClubBySlugClient`, `fetchClubFeedClient`, `fetchOfficialNotificationsClient` (`src/lib/posts/client-queries.ts`) — Browser-side Supabase queries protected by RLS.
  - `isOnboardingComplete` (`src/lib/auth/onboarding-check.ts`) — Client-safe onboarding completion check.
- **Why each change was made**: User requested switching all pages from server rendering to client rendering. Keeping `src/proxy.ts` and server actions (`createPost`, `deletePost`, `submitReport`, `completeOnboarding`, `signOut`) preserves server-side route protection and write validation.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` run after edits.
- **Manual steps required**: None.
- **Known issues or follow-ups**: `SPEC.md` states "Reads in server components where practical"; this override is logged in Section 8 Decisions log.


### Fix: onboarding error handling and loop guard
- **Date and time**: 2026-11-30 01:00 IST
- **Task / prompt**: Fix `/onboarding` getting stuck on `"Loading onboarding..."`.
- **Summary**: Added `try/catch`, missing-profile error state, and `Sign out` button to `src/app/onboarding/page.tsx` and `src/app/(app)/layout.tsx`. Previously, if `fetchCurrentProfileClient()` returned `null` (missing `public.profiles` row for a pre-created user) or threw an error, `/onboarding` redirected back to `/login` which `src/proxy.ts` bounced right back to `/onboarding`, or left `loading = true` forever.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `OnboardingPage` (`src/app/onboarding/page.tsx`) — Added `try/catch` and missing-profile error UI with `Sign out`.
  - `AppLayout` (`src/app/(app)/layout.tsx`) — Added `try/catch` and `ErrorState` + `Sign out`.
- **Why each change was made**: Prevents silent infinite loading or `/onboarding` <-> `/login` redirect loops when a user's `public.profiles` row is missing or a network error occurs.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0).
- **Manual steps required**: If the missing-profile error appears for users created before migrations `0001`–`0005`, run the `insert into public.profiles ... from auth.users` backfill SQL in Supabase SQL Editor.
- **Known issues or follow-ups**: None.


### Step 12: admin part A
- **Date and time**: 2026-11-30 01:04 IST
- **Task / prompt**: Build `/admin` server-side guard, admin layout with tabs (`Users`, `Clubs`, disabled `Reports`/`Posts`/`Research`), `/admin/users` role management, and `/admin/clubs` club & club-admin management.
- **Summary**: Built shared server-side admin guards (`requireAdminPage`, `requireAdminAction`) returning `notFound()` for non-admins; built `/admin/layout.tsx`, `/admin/not-found.tsx`, `/admin/page.tsx`, and `AdminTabs`; implemented `changeUserRole` (blocking self-role changes and last-admin demotion), `createClub`, `updateClub`, `addClubAdmin`, and `removeClubAdmin` (implementing the `student` <-> `club_admin` role-sync decision); and built `/admin/users` and `/admin/clubs` with search, confirmation dialogs, loading states, and toasts.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/admin.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/admin/admin-tabs.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/not-found.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/users-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/clubs-client.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `requireAdminPage`, `requireAdminAction` (`src/lib/auth/admin.ts`) — Server-side admin role enforcement (`notFound()` for pages, error object for actions).
  - `changeUserRole`, `createClub`, `updateClub`, `addClubAdmin`, `removeClubAdmin` (`src/app/(app)/admin/actions.ts`) — Server-validated admin mutations.
  - `AdminTabs`, `AdminLayout`, `AdminNotFound`, `UsersClient`, `AdminUsersPage`, `ClubsClient`, `AdminClubsPage` — Admin shell, users management, and clubs/club-admins management.
- **Why each change was made**:
  - Centralized admin checking in `src/lib/auth/admin.ts` so every `/admin` page and server action enforces `role === 'admin'` on the server, never relying on UI link hiding.
  - Kept `/admin` pages server-guarded as explicitly required by `SPEC.md` and the prompt.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` run after edits.
- **Manual steps required**: None.
- **Known issues or follow-ups**: `Reports`, `Posts`, and `Research` tabs are disabled placeholders until Step 13.


### Step 13: admin part B
- **Date and time**: 2026-11-30 01:07 IST
- **Task / prompt**: Build Admin Dashboard Part B (`/admin/reports`, `/admin/posts`, `/admin/research`) using the shared server-side admin guard, with confirmations, toasts, loading states, and plain-language errors.
- **Summary**: Enabled `Reports`, `Posts`, and `Research` tabs in `AdminTabs`; added `resolveReportsForPost` and `moderatePost` server actions in `src/app/(app)/admin/actions.ts`; built `/admin/reports` (open reports grouped by post with Dismiss/Hide/Remove + resolved reports view); built `/admin/posts` (latest 50 posts with status/category filters and Hide/Remove/Restore/Retract); created shared `ResearchManager` and `src/lib/research/actions.ts` (`addResearchPaper`, `removeResearchPaper`) used by `/admin/research` and ready for Step 14; and recorded the admin audit log idea under Section 10 `Ideas not built`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/research/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/reports-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/posts-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/research/page.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts` (added `ResearchPaper`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/admin/admin-tabs.tsx` (enabled `Reports`, `Posts`, and `Research` tabs)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/actions.ts` (added `resolveReportsForPost` and `moderatePost`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `resolveReportsForPost`, `moderatePost` (`src/app/(app)/admin/actions.ts`) — Server-guarded report resolution and post moderation (`hide`, `remove`, `restore`, `retract`).
  - `addResearchPaper`, `removeResearchPaper`, `RESEARCH_CATEGORIES` (`src/lib/research/actions.ts`) — Shared faculty/admin research paper mutations.
  - `ResearchManager` (`src/components/research/research-manager.tsx`) — Shared add/list/remove UI for research papers.
  - `AdminReportsPage`, `ReportsClient`, `AdminPostsPage`, `AdminPostsClient`, `AdminResearchPage` — Admin Part B routes and interactive clients.
- **Why each change was made**:
  - Extracted `ResearchManager` and `src/lib/research/actions.ts` into shared modules so Step 14's `/research` hub reuses the exact same form, validation, and actions without duplication.
  - Restricted `Retract` in `moderatePost` to `is_official = true` posts so casual posts cannot be retracted.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` run after edits.
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 14: research hub
- **Date and time**: 2026-11-30 01:09 IST
- **Task / prompt**: Build `/research` (AI Research Hub with URL-param category chips, skeleton/empty/error states, faculty/admin `/research/add` and remove controls) and add 3 sample papers to `supabase/seed.sql` (no difficulty levels).
- **Summary**: Updated `RESEARCH_CATEGORIES` in `src/lib/research/actions.ts` to `NLP`, `Computer Vision`, `Generative AI`, `Reinforcement Learning`, and `Other` and updated `ResearchManager` with `showAddForm` and `onAddedRedirectTo` props; built `/research` (`src/app/(app)/research/page.tsx`) with URL-param category chips, skeleton/empty/error states, `'Read original paper'` safe external link, and faculty/admin `'Add paper'` + remove controls; built `/research/add` (`src/app/(app)/research/add/page.tsx`) guarded for `faculty` and `admin`; and added 3 sample papers (Attention Is All You Need, ResNet, LoRA) to `supabase/seed.sql`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/add/page.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/research/actions.ts` (aligned `RESEARCH_CATEGORIES` to `NLP`, `Computer Vision`, `Generative AI`, `Reinforcement Learning`, `Other`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx` (added `showAddForm`, `onAddedRedirectTo`, and `'Read original paper'` label)
  - `/Users/aaryanvijay/Desktop/Orange/supabase/seed.sql` (added 3 sample papers with arXiv links and beginner-friendly summaries)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `ResearchPage`, `ResearchHubInner` (`src/app/(app)/research/page.tsx`) — AI Research Hub with category chips and role-gated add/remove.
  - `AddResearchPaperPage` (`src/app/(app)/research/add/page.tsx`) — Faculty/admin-only page reusing `ResearchManager`.
- **Why each change was made**:
  - Reused `ResearchManager` and `src/lib/research/actions.ts` across `/admin/research`, `/research`, and `/research/add` to avoid duplicating form validation and paper cards.
  - Built no difficulty levels as instructed.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` run after edits.
- **Manual steps required**: None (remember to replace `YOUR_USER_ID_HERE` before running `supabase/seed.sql` in dev).
- **Known issues or follow-ups**: None.


### Step 15: pwa and polish
- **Date and time**: 2026-11-30 01:11 IST
- **Task / prompt**: Make ORANGE installable as a PWA (manifest, 192/512 placeholder icons, Apple touch icon, theme-color), configure site metadata + `noindex`/`robots.txt`, configure `next/image` for Supabase Storage without layout shift, build a custom 404 page, and run a consistency/contrast pass (no offline support or push notifications).
- **Summary**: Added `src/app/manifest.ts`, `src/app/robots.ts`, `src/app/not-found.tsx`, and generated placeholder PNG icons (`public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`). Updated `src/app/layout.tsx` with `Metadata` (`title` template, `description`, `robots: { index: false, follow: false }`, icons, `appleWebApp`) and `Viewport` (`themeColor: "#E7833D"`), and updated `src/proxy.ts` matcher so `manifest.webmanifest` and `robots.txt` bypass auth redirects. Configured `images.remotePatterns` in `next.config.ts` for `*.supabase.co` and `NEXT_PUBLIC_SUPABASE_URL`, and migrated `PostCard` and `CreatePostForm` from `<img>` to `next/image` (`fill` inside `aspect-[16/10]` containers) for zero layout shift. Completed a consistency/contrast pass fixing `text-deep-orange` (low contrast on light surfaces) to `text-accent-text` in `src/app/onboarding/onboarding-form.tsx` and `src/app/health/page.tsx`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/manifest.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/robots.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/not-found.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/public/icons/icon-192.png`
  - `/Users/aaryanvijay/Desktop/Orange/public/icons/icon-512.png`
  - `/Users/aaryanvijay/Desktop/Orange/public/icons/apple-touch-icon.png`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx` (added `title` template, `robots` noindex/nofollow, `icons`, `appleWebApp`, and `viewport.themeColor`)
  - `/Users/aaryanvijay/Desktop/Orange/src/proxy.ts` (excluded `manifest.webmanifest` and `robots.txt` from auth redirect matcher)
  - `/Users/aaryanvijay/Desktop/Orange/next.config.ts` (added `images.remotePatterns` for Supabase Storage)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (switched post image to `next/image` with `fill` and `sizes`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx` (switched local blob preview to `next/image` with `fill` and `unoptimized`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/onboarding-form.tsx` (consistency/contrast fix: `text-deep-orange` -> `text-accent-text`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/health/page.tsx` (consistency/contrast fix: `text-deep-orange` -> `text-accent-text`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `manifest` (`src/app/manifest.ts`) — App Router PWA manifest (`ORANGE`, `standalone`, `start_url: "/"`, `#FFF9F3` background, `#E7833D` theme).
  - `robots` (`src/app/robots.ts`) — Disallows all crawlers (`disallow: "/"`).
  - `NotFound` (`src/app/not-found.tsx`) — Friendly custom 404 screen.
  - `viewport` (`src/app/layout.tsx`) — Sets `themeColor: "#E7833D"`.
- **Why each change was made**:
  - Excluded `manifest.webmanifest` and `robots.txt` in `src/proxy.ts` so browsers and crawlers receive them directly instead of a `/login` redirect.
  - Used `next/image` `fill` inside fixed `aspect-[16/10]` containers so images never cause Cumulative Layout Shift (CLS) and satisfy `@next/next/no-img-element`.
  - Replaced remaining `text-deep-orange` (`#E7833D`) text uses with `text-accent-text` (`#B55312`) so all text on cream/white surfaces meets WCAG 4.5:1 contrast.
  - Added no service worker (no offline support) and no push notifications as requested.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero warnings/errors; `/manifest.webmanifest`, `/robots.txt`, and `/_not-found` built cleanly.
- **Manual steps required**: `PENDING MANUAL` — Replace placeholder PWA icons (`public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`) with the real ORANGE logo.
- **Known issues or follow-ups**: None.


### Step 16: cleanup and qa
- **Date and time**: 2026-11-30 01:14 IST
- **Task / prompt**: Delete `TEMPORARY` routes (`/health`, `/ui-kit`) and dead code/unused packages/unused env vars, run a full security/quality audit, verify `home`/`club`/`both` rules end to end, write `docs/TESTING.md`, and run `lint`, `typecheck`, and `build`.
- **Summary**: Deleted temporary `/health` and `/ui-kit` pages along with 7 unused server-rendering-era files left over from the client-rendering migration, moving `ClubListItem` and `ClubWithAdmins` into `src/types/database.ts`. Verified zero unused npm packages, zero unused env vars, zero `dangerouslySetInnerHTML`/`innerHTML`, zero `service_role` usage, zero secrets in repo or git history, zero `select(*)` queries, and zero hardcoded email domains in `src/`. Fixed missing error states on `/profile` (stuck-skeleton when `profile` is null) and `/clubs`, and added `emoji` length validation (`<= 16`) in `createClub`/`updateClub`. Re-verified `home`, `club`, and `both` visibility rules across DB constraints, RLS, server actions, and client queries. Created `docs/TESTING.md` with a role-by-role manual test matrix, phone-size checks, and upload tests.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/docs/TESTING.md`
- **Files deleted**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/health/page.tsx` (`TEMPORARY`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/ui-kit/page.tsx` (`TEMPORARY`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/home-feed-client.tsx` (unused after client-rendering switch)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/club-feed-client.tsx` (unused after client-rendering switch)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/actions.ts` (unused `loadMoreHomePosts`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/actions.ts` (unused `loadMoreClubPosts`)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/queries.ts` (unused server feed queries)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/notifications.ts` (unused server notification queries)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/clubs/queries.ts` (unused server club queries; types moved to `src/types/database.ts`)
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts` (added `ClubListItem` and `ClubWithAdmins`)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts` (updated type import to `@/types/database`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/page.tsx` (updated type import to `@/types/database`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx` (updated type import + added `ErrorState` on fetch failure)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx` (updated type import to `@/types/database`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx` (replaced `loading || !profile` skeleton trap with `ErrorState` when `!profile`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/actions.ts` (added `emoji.length <= 16` validation in `createClub` and `updateClub`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `ClubListItem`, `ClubWithAdmins` (`src/types/database.ts`) — Relocated shared club interfaces.
  - `ProfilePage` (`src/app/(app)/profile/page.tsx`) and `ClubsPage` (`src/app/(app)/clubs/page.tsx`) — Added `ErrorState` handling.
- **Why each change was made**:
  - Removed `/health`, `/ui-kit`, and the 7 unused server-era files to eliminate dead code and shrink the production bundle (`24` -> `22` routes).
  - Relocated `ClubListItem`/`ClubWithAdmins` into `src/types/database.ts` so deleting `src/lib/clubs/queries.ts` left zero dangling imports.
  - Fixed `/profile` `!profile` fallback so a failed profile fetch shows a retryable `ErrorState` instead of an infinite skeleton.
- **Verification**:
  - `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 after all edits and deletions (`22/22` routes built).
  - Static scans confirmed no `dangerouslySetInnerHTML`, no `service_role`, no secrets in git history, no `select(*)`, and no hardcoded email domains in `src/`.
- **Manual steps required**: Execute `docs/TESTING.md` manually against the live Supabase project, alongside existing `PENDING MANUAL` items in Section 6.
- **Known issues or follow-ups**: None.


### Step 17: deployment prep
- **Date and time**: 2026-11-30 01:15 IST
- **Task / prompt**: Write `docs/DEPLOYMENT.md` with exact click-by-click steps and commands for GitHub, Vercel, Supabase URL config, free-tier custom SMTP, Storage verification, post-deployment phone smoke test, Vercel rollback, and assigning initial faculty/club admins; verify `next.config.ts` and build settings; record all manual steps as `PENDING MANUAL`.
- **Summary**: Audited `next.config.ts` and `package.json` to confirm production readiness (`images.remotePatterns` for Supabase Storage, standard `next build`/`next start`, zero service-role usage). Created `docs/DEPLOYMENT.md` covering all 8 deployment, SMTP, smoke test, rollback, and initial-role sections without exposing any secret values. Updated Section 6 (`Manual setup checklist`) in `work_done.md` with `PENDING MANUAL` deployment items.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/docs/DEPLOYMENT.md`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md` (updated Current status, File map, Manual setup checklist, and Chronological task log)
- **Objects / symbols / DB items created or changed**: None (documentation and deployment checklist only).
- **Why each change was made**:
  - Documented Resend free-tier SMTP setup (`smtp.resend.com:465`) because Supabase's built-in email sender has a strict hourly rate limit unsuitable for campus-wide OTP/email traffic.
  - Listed only environment variable names (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN`) in `docs/DEPLOYMENT.md` to comply with secret-hygiene rules.
- **Verification**: `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` run after edits.
- **Manual steps required**: All deployment, Supabase URL/SMTP configuration, live storage test, phone smoke test, and initial admin/faculty/club-admin setup steps recorded as `PENDING MANUAL` in Section 6.
- **Known issues or follow-ups**: None.


### Step 17.1: runtime QA fixes (`AppLayout` & `"use server"` constant exports)
- **Date and time**: 2026-11-30 01:27 IST
- **Task / prompt**: Test the live app signed in as `admin@zenithschool.ai`, read runtime/console errors, and fix them.
- **Summary**: Tested all routes in the browser (`http://localhost:3000`) and fixed two runtime bugs: (1) `AppLayout` (`src/app/(app)/layout.tsx`) previously returned a skeleton without `{children}` while loading, triggering Next.js 16's `Dropped segment` / `instant-unrendered-segment` error on `/`; updated `AppLayout` to render `AppShell` + `{children}` immediately with a fallback profile while loading. (2) `/research` crashed with `RESEARCH_CATEGORIES.map is not a function` because `RESEARCH_CATEGORIES` (and `REPORT_REASONS` in `report-actions.ts`) were exported as `const` arrays from `"use server"` files; moved them to `src/lib/research/constants.ts` and `src/lib/posts/report-constants.ts`. Also observed `/admin/*` returning 404 for `admin@zenithschool.ai` because its `public.profiles.role` in Supabase is currently `student` (not yet promoted to `admin`).
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/research/constants.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/report-constants.ts`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx` (always render `AppShell` + `{children}` while profile loads)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/research/actions.ts` (moved `RESEARCH_CATEGORIES` to `constants.ts`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/page.tsx` (import `RESEARCH_CATEGORIES` from `constants.ts`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx` (import `RESEARCH_CATEGORIES` from `constants.ts`)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/report-actions.ts` (moved `REPORT_REASONS` to `report-constants.ts`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (import `REPORT_REASONS` from `report-constants.ts`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `RESEARCH_CATEGORIES` (`src/lib/research/constants.ts`), `REPORT_REASONS`, `ReportReason` (`src/lib/posts/report-constants.ts`) — Client-safe constant exports.
- **Why each change was made**:
  - Next.js `"use server"` modules only allow `async` function exports; non-function exports become server action proxies on the client and crash `.map()`.
  - Rendering `{children}` immediately in `AppLayout` satisfies Next.js 16 `cacheComponents` instant-navigation validation and avoids layout-to-page data waterfalls.
- **Verification**: Verified `/`, `/clubs`, `/research`, `/notifications`, `/create`, and `/profile` in the live browser with 0 console errors and no Next.js DevTools issue badges; ran `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` after edits.
- **Manual steps required**: Promote `admin@zenithschool.ai` to `role = 'admin'` in Supabase SQL Editor to access `/admin/*`.
- **Known issues or follow-ups**: None.


### Step 17.2: fix `/admin/*` Next.js 16 blocking-prerender-dynamic error
- **Date and time**: 2026-12-01 17:18 IST
- **Task / prompt**: Add `export const instant = false` to `src/app/(app)/admin/layout.tsx` to resolve Next.js 16 `blocking-prerender-dynamic` error on `/admin/users` (and sibling `/admin/*` routes).
- **Summary**: Added `export const instant = false;` to `AdminLayout` (`src/app/(app)/admin/layout.tsx`) so Next.js 16 allows server-side `requireAdminPage()` (`connection()` + cookie read) on `/admin/*` routes without throwing `blocking-prerender-dynamic` errors.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/layout.tsx` (added `export const instant = false;`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/page.tsx` (added `export const instant = false;`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/page.tsx` (added `export const instant = false;`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/page.tsx` (added `export const instant = false;`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/page.tsx` (added `export const instant = false;`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/research/page.tsx` (added `export const instant = false;`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `instant` (`src/app/(app)/admin/layout.tsx`) — Route segment config set to `false` for `/admin/*`.
- **Why each change was made**:
  - `/admin/*` is strictly server-guarded for admins (`requireAdminPage()` returning `notFound()` for non-admins); setting `instant = false` on the shared admin layout resolves the Next.js 16 `cacheComponents` error across all admin sub-routes cleanly.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0, `22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 17.3: 1:1 club cards, image upload, tagline, 12 color presets, and admin Create Club button
- **Date and time**: 2026-12-01 17:46 IST
- **Task / prompt**: Add an admin-only "Create club" button on `/clubs`, switch `/clubs` to 1:1 square cards with optional tagline, background image upload (max 3 MB), and 12 text-color presets.
- **Summary**: Added `0006_club_cards.sql` (`tagline`, `image_url`, `text_color` on `clubs` + `club-images` 3 MB bucket with admin-only write policies); created `src/lib/clubs/constants.ts` with 12 high-contrast text-color presets; parameterized `compressImageInBrowser` in `src/lib/posts/image.ts` to support 3 MB club images; built reusable `ClubCard` (`aspect-square`, `object-cover`, contrast scrim) and `ClubAppearanceFields` (tagline, 3 MB image upload, 12-color swatch picker, live 1:1 preview); updated `createClub`/`updateClub` with shared `validateClubInput`; updated `/admin/clubs` and `/clubs` (2-col mobile / 3-col desktop 1:1 grid + admin-only "Create club" button).
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0006_club_cards.sql`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/clubs/constants.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-appearance-fields.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts` (added `tagline`, `image_url`, `text_color` to `ClubListItem`)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/image.ts` (parameterized `maxBytes` and `maxDimension` in `compressImageInBrowser`)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts` (selected `tagline`, `image_url`, `text_color` in club queries)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/actions.ts` (extracted `validateClubInput` and added `tagline`, `image_url`, `text_color`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/page.tsx` (selected `tagline`, `image_url`, `text_color`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/clubs-client.tsx` (wired `ClubAppearanceFields` and `club-images` upload into Create and Edit)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx` (added admin-only "Create club" button and 1:1 `ClubCard` grid)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `CLUB_TEXT_COLOR_PRESETS`, `CLUB_IMAGE_MAX_BYTES`, `isValidClubTextColor`, `getClubTextColorPreset` (`src/lib/clubs/constants.ts`)
  - `ClubCard` (`src/components/clubs/club-card.tsx`), `ClubAppearanceFields` (`src/components/clubs/club-appearance-fields.tsx`)
  - `validateClubInput` (`src/app/(app)/admin/actions.ts`)
  - `clubs.tagline`, `clubs.image_url`, `clubs.text_color`, `club-images` bucket (`supabase/migrations/0006_club_cards.sql`)
- **Why each change was made**:
  - Created a dedicated `club-images` bucket (3 MB limit, admin-only writes) instead of reusing `post-images` (2 MB limit, user-folder writes).
  - Extracted `ClubCard`, `ClubAppearanceFields`, and `validateClubInput` to avoid duplicating card rendering, form fields, and server validation across `/clubs`, Create Club, and Edit Club.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all passed (exit code 0, `22/22` routes built).
- **Manual steps required**: `PENDING MANUAL` — Run `supabase/migrations/0006_club_cards.sql` in the Supabase SQL Editor.
- **Known issues or follow-ups**: None.


### Step 18: link safety verification (domain blocklist and URL shortener ban)
- **Date and time**: 2026-12-02 12:24 IST
- **Task / prompt**: Add a link-safety verification layer using an adult/NSFW domain blocklist and URL shortener ban so unsafe or masked links cannot be posted.
- **Summary**: Created `src/lib/posts/link-safety.ts` defining `BLOCKED_URL_SHORTENER_DOMAINS`, `BLOCKED_ADULT_TLDS`, `BLOCKED_ADULT_DOMAINS`, `validateSafeHttpUrl`, and `findBlockedUrlInText`. Re-exported them from `src/lib/posts/validation.ts` and wired them into `CreatePostForm` (`src/app/(app)/create/create-post-form.tsx`), `createPost` (`src/app/(app)/create/actions.ts`), and `addResearchPaper` (`src/lib/research/actions.ts`) to validate both the dedicated link field and any `http(s)://` URLs pasted inside titles/bodies/summaries. Added `supabase/migrations/0007_link_safety.sql` to enforce the same blocklist and shortener ban at the Postgres trigger level (`posts_enforce_safe_links` and `research_papers_enforce_safe_links`).
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/link-safety.ts`
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0007_link_safety.sql`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/validation.ts` (re-exported `validateSafeHttpUrl`, `findBlockedUrlInText`, `LinkSafetyResult`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/actions.ts` (validated `linkUrl` and inline URLs in `title`/`body`; mapped DB trigger errors in `mapPostInsertError`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx` (validated `linkUrl` and inline URLs in `title`/`body` client-side; updated link field helper text)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/research/actions.ts` (validated `linkUrl` and inline URLs in `title`/`summary` in `addResearchPaper`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `BLOCKED_ADULT_TLDS`, `BLOCKED_URL_SHORTENER_DOMAINS`, `BLOCKED_ADULT_DOMAINS`, `LinkSafetyResult`, `validateSafeHttpUrl`, `findBlockedUrlInText` (`src/lib/posts/link-safety.ts`) — Client- and server-safe link verification helpers.
  - `public.assert_safe_url(text, boolean)`, `public.enforce_safe_post_links()`, `posts_enforce_safe_links`, `public.enforce_safe_research_links()`, `research_papers_enforce_safe_links` (`supabase/migrations/0007_link_safety.sql`) — Database-layer enforcement against direct Supabase REST bypasses.
- **Why each change was made**:
  - Used a domain blocklist + URL shortener ban rather than a strict domain allowlist so students can still share legitimate project sites, portfolios, GitHub, YouTube, and Google Drive links while blocking adult sites and masked redirectors.
  - Checked inline URLs in `title`/`body`/`summary` in addition to `link_url` so users cannot bypass the link field by pasting a blocked URL directly into post text.
  - Added `0007_link_safety.sql` triggers instead of relying solely on Next.js server actions so direct Supabase API inserts/updates are blocked too.
- **Verification**: Ran targeted verification of `validateSafeHttpUrl` and `findBlockedUrlInText` across valid links, subdomains, trailing-dot URLs, adult domains/TLDs, and URL shorteners, plus `npm run lint`, `npm run typecheck`, and `npm run build` after all edits.
- **Manual steps required**: `PENDING MANUAL` — Run `supabase/migrations/0007_link_safety.sql` in the Supabase SQL Editor.
- **Known issues or follow-ups**: Static blocklists catch known adult domains and shorteners; unknown/newly registered domains remain covered by user reporting + admin moderation (or a future report auto-hide threshold if desired).


### Step 19: Cloudflare tunnel dev setup for phone testing
- **Date and time**: 2026-12-02 12:26 IST
- **Task / prompt**: Set up a Cloudflare tunnel so the user can test the app on their phone.
- **Summary**: Updated `next.config.ts` to allow `*.trycloudflare.com` in `allowedDevOrigins` and `experimental.serverActions.allowedOrigins` strictly when `NODE_ENV === "development"` so Next.js 16 dev assets and Server Actions work over Cloudflare quick tunnels without weakening production security. Verified `lint`, `typecheck`, and `build`, then launched `npm run dev` and `cloudflared tunnel --url http://localhost:3000`.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/next.config.ts` (added dev-only `allowedDevOrigins` and `serverActions.allowedOrigins` for `*.trycloudflare.com`)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `isDev` / `nextConfig` (`next.config.ts`) — Development-only tunnel origin allowlist.
- **Why each change was made**:
  - Next.js 16 blocks cross-origin dev asset requests (`allowedDevOrigins`) and rejects Server Actions whose `Origin` differs from `localhost:3000` (`serverActions.allowedOrigins`) when accessed through a tunnel.
  - Gated behind `process.env.NODE_ENV === "development"` so production builds do not trust `*.trycloudflare.com`.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` passed after editing `next.config.ts`; verified `next dev` listening on port 3000 and `cloudflared` tunnel URL active.
- **Manual steps required**: Open the printed `https://*.trycloudflare.com` URL on your phone to test.
- **Known issues or follow-ups**: Quick tunnels (`trycloudflare.com`) generate a new temporary URL each time `cloudflared` restarts and remain open only while the background process runs.


### Step 20: development-only test student accounts SQL script
- **Date and time**: 2026-12-02 14:18 IST
- **Task / prompt**: Create a SQL script to add a few basic student test accounts.
- **Summary**: Created `supabase/seed_test_students.sql` (development-only, idempotent `DO $$` block) that inserts 5 confirmed password-login student accounts (`student2@zenithschool.ai` through `student6@zenithschool.ai`) into `auth.users` and `auth.identities`, lets `on_auth_user_created` create their `public.profiles` rows with default `role = 'student'`, and populates `full_name`, `bio`, `interests`, and `rules_accepted_at` so they are ready to use immediately.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/seed_test_students.sql`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**: None in app code or migrations (dev-only seed script).
- **Why each change was made**:
  - Placed in `supabase/seed_test_students.sql` rather than `supabase/migrations/` so test accounts are never applied as a production schema migration.
  - Populated `auth.identities` alongside `auth.users` because Supabase Auth requires an `email` identity row for `signInWithPassword` to succeed, and skipped existing emails for safe re-runs.
- **Verification**: Reviewed SQL against `0001_schema.sql`, `0002_functions_and_triggers.sql` (`handle_new_user`), and `login-form.tsx`; ran `npm run lint`, `npm run typecheck`, and `npm run build` after edits.
- **Manual steps required**: Run `supabase/seed_test_students.sql` in the Supabase SQL Editor (development only).
- **Known issues or follow-ups**: None.


### Step 20.1: update test student seed script (`student1`–`student5`, `orange1234`, polished profiles)
- **Date and time**: 2026-12-02 14:21 IST
- **Task / prompt**: Update test student emails to `student1`–`student5@zenithschool.ai`, password to `orange1234`, and add polished profile bios and interests matching `INTEREST_OPTIONS`.
- **Summary**: Updated `supabase/seed_test_students.sql` to use `student1@zenithschool.ai` through `student5@zenithschool.ai`, password `orange1234`, full realistic names/bios, and valid `INTEREST_OPTIONS` (`Coder`, `Artist`, `Musician`, `Photographer`, `Writer`, `Researcher`, `Gamer`, `Other`), while safely updating profiles even if an email already exists in `auth.users`.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/seed_test_students.sql`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**: None in app code or migrations.
- **Why each change was made**:
  - Matched `interests` to `INTEREST_OPTIONS` in `src/lib/constants.ts` so profile tags match the onboarding UI options.
  - Switched from skipping existing `auth.users` to looking up `v_user_id` so existing `student1`–`student5` rows also receive the polished profile data without duplicate-key errors.
- **Verification**: Ran `npm run lint`, `npm run typecheck`, and `npm run build` after edits.
- **Manual steps required**: Run `supabase/seed_test_students.sql` in the Supabase SQL Editor (development only).
- **Known issues or follow-ups**: None.


### Step 21: standalone HTML mockup of current UI
- **Date and time**: 2026-12-02 21:00 IST
- **Task / prompt**: Create a standalone normal HTML mockup of ORANGE's current UI before transferring the website UI to the provided glass design template style.
- **Summary**: Created `docs/current_ui_mockup.html`, a self-contained interactive HTML/CSS/JS mockup mirroring ORANGE's current flat cream UI (`src/app/globals.css` tokens, `AppShell` desktop topbar & mobile bottom nav, and all 11 current screens: Home feed with Official strip & category chips & post variants, Clubs 1:1 grid, Club Detail, AI Research Hub, Create Post, Official Notifications, Profile, Admin 5-tab dashboard, Login, Onboarding, and Rules). Left the Next.js application UI untouched per scope.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/docs/current_ui_mockup.html`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `navigate`, `toggleRoleView`, `toggleAccountMenu`, `togglePostMenu`, `switchAdminTab`, `setCreateDest`, `handleMockCreatePost`, `toggleReadMore`, `openReportModal`, `openDeleteModal`, `confirmMockDelete`, `showToast` (`docs/current_ui_mockup.html`) — Client-side mockup navigation and interactive state helpers.
- **Why each change was made**:
  - Placed the mockup at `docs/current_ui_mockup.html` to keep it inside the project `docs/` folder (per `SPEC.md` layout and `AGENTS.md` workspace boundary) without altering the live Next.js routes yet.
  - Built only current ORANGE features (no upvotes, comments, leaderboard, search, or dark mode) so it serves as an accurate 1:1 baseline of the existing UI prior to the glass-style transfer.
- **Verification**: Verified all 11 screen sections, interactive filtering, modals, and role switcher in `docs/current_ui_mockup.html`; ran `npm run lint`, `npm run typecheck`, and `npm run build`.
- **Manual steps required**: Open `/Users/aaryanvijay/Desktop/Orange/docs/current_ui_mockup.html` in a browser to review the current UI baseline alongside `orange_glass_ui_preview.html`.
- **Known issues or follow-ups**: Transferring the live Next.js UI to the glass design style (`orange_glass_ui_preview.html`) will require updating the "No glass effects" / palette design note in `SPEC.md` and logging that decision in `work_done.md`.


### Step 22: desktop glass UI mockup from uploaded wireframe
- **Date and time**: 2026-12-02 22:35 IST
- **Task / prompt**: Create a desktop HTML mockup based on the uploaded `FOR LAPTOPS` hand-drawn wireframe image in the glass UI design style.
- **Summary**: Created `docs/desktop_glass_mockup.html`, translating the uploaded desktop wireframe (`orange` brand mark, left sidebar with `Home`/`Clubs`/`Research`/`Settings` + `Log out | Dark` toggle, top search bar + category filter chips + bell + avatar, `What's New` horizontal strip, `Daily Posts` feed column, and `Interviews` + `Pinned / Trending` right column) into the frosted-glass visual system from `orange_glass_ui_preview.html` (light & dark glass themes). Left the Next.js application UI untouched.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/docs/desktop_glass_mockup.html`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `switchView`, `toggleDarkMode`, `toggleLike`, `toggleFollow`, `openCreateModal`, `closeCreateModal`, `publishMockPost`, `showToast` (`docs/desktop_glass_mockup.html`) — Interactive mockup navigation, theme switch, filtering, search, and post creation preview helpers.
- **Why each change was made**:
  - Placed the mockup at `docs/desktop_glass_mockup.html` so it stays cleanly inside `docs/` without modifying live Next.js routes while the user reviews the desktop layout.
  - Preserved the exact structure of the uploaded `FOR LAPTOPS` sketch while styling every surface with the glassmorphism palette, backdrop blur, and dark-mode toggle from `orange_glass_ui_preview.html`.
- **Verification**: Verified all views (`Home`, `Clubs`, `Research`, `Settings`), category filters, search filter, dark mode toggle, and modal in `docs/desktop_glass_mockup.html`; ran `npm run lint`, `npm run typecheck`, and `npm run build`.
- **Manual steps required**: Open `/Users/aaryanvijay/Desktop/Orange/docs/desktop_glass_mockup.html` in a browser and confirm how to handle `SPEC.md` out-of-scope items (`Search`, `Follow`, `Likes`, `Comments`, `Interviews`, `Dark mode`, glass effects) before transferring to the Next.js app.
- **Known issues or follow-ups**: Out-of-scope sketch elements are preview-only in the mockup and logged in Section 10 (`Ideas not built`) until explicitly approved in `SPEC.md`.


### Step 22.1: align desktop mockup dark mode with `orange_glass_ui_preview.html`
- **Date and time**: 2026-12-02 22:49 IST
- **Task / prompt**: Implement dark mode in `docs/desktop_glass_mockup.html` matching `orange_glass_ui_preview.html`.
- **Summary**: Aligned `body.dark` CSS variables in `docs/desktop_glass_mockup.html` with `orange_glass_ui_preview.html` (`--bg1: #18231e`, `--bg2: #27352d`, `--glass`, `--glass-strong`, `--line`, `--text`, `--sub`, `--shadow`, `--input`, `--chip`, `--forest`), added a topbar `☾ Dark` / `☀ Light` button (`#themeToggle`) synced with the sidebar `Dark` switch and `localStorage`, set `color-scheme: dark` with dark `<select>` options, and added dark-mode surface styling for `.club-card-warm` and `.club-emoji`.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/docs/desktop_glass_mockup.html`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `syncThemeUI`, `toggleDarkMode`, `.theme-btn`, `.club-card-warm` (`docs/desktop_glass_mockup.html`) — Topbar dark/light button, synced theme state + `localStorage` persistence, and dark-theme club card styling.
- **Why each change was made**:
  - Added the topbar `☾ Dark` / `☀ Light` button alongside the sidebar switch so dark mode is immediately discoverable in the same place as `orange_glass_ui_preview.html`.
  - Replaced inline peach background styling on the `Photography Club` card with `.club-card-warm` so dark mode keeps clean contrast.
- **Verification**: Ran `npm run lint`, `npm run typecheck`, and `npm run build` after edits.
- **Manual steps required**: Open `/Users/aaryanvijay/Desktop/Orange/docs/desktop_glass_mockup.html` and click `☾ Dark` in the top bar (or the `Dark` switch in the sidebar footer).
- **Known issues or follow-ups**: None.


### Step 23: premium UI fluidity, Motion system, and rendering performance upgrades
- **Date and time**: 2026-12-02 23:08 IST
- **Task / prompt**: Audit architecture/rendering, integrate `motion` (`npm install motion`) with a reusable motion system, implement smooth navigation/tabs/popovers/modals/feed/image/skeleton interactions, optimize performance, and verify across desktop and mobile.
- **Summary**: Audited all UI, shell, feed, club, research, profile, and form components; installed `motion` (`^14.14.0`); created a centralized motion system (`src/lib/motion/tokens.ts`, `MotionProvider`, `MotionPage`, `MotionFeedItem`, `SmoothImage`); upgraded `Button`, `Dialog`, `ToastProvider` (eliminated full-app re-renders via isolated `ToastViewport` subscriber pattern), `Skeleton` (GPU-composited CSS shimmer + `prefers-reduced-motion` rule), `AppShell` (shared `layoutId` desktop/mobile nav indicators, animated account popover, bell badge pop), `AdminTabs`, `PostCard` (`React.memo`, outside-click/Escape menu fix, smooth expansion, `SmoothImage`), `ClubCard` (removed per-card `backdrop-blur-[2px]`), `HomePage`, `ClubDetailPage`, `ClubsPage`, `ResearchPage`, `ResearchManager`, `ProfilePage`, `NotificationsPage`, `CreatePostForm`, and `OnboardingForm`. Fixed a rapid-category-switch race condition discovered during browser QA by separating mount-only profile/official fetches from category queries with a `requestIdRef` guard.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/motion/tokens.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/motion/motion-provider.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/motion/primitives.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/package.json` & `package-lock.json` (added `motion@^14.14.0`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx` (wrapped with `MotionProvider`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css` (added GPU-composited `.skeleton-shimmer` and `@media (prefers-reduced-motion: reduce)`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/button.tsx`, `dialog.tsx`, `toast.tsx`, `skeleton.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/admin/admin-tabs.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`, `clubs/page.tsx`, `clubs/[slug]/page.tsx`, `research/page.tsx`, `profile/page.tsx`, `notifications/page.tsx`, `create/create-post-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/onboarding-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `MOTION_DURATION`, `MOTION_EASE`, `MOTION_SPRING`, `MOTION_TAP`, `PAGE_VARIANTS`, `POPOVER_VARIANTS`, `MODAL_BACKDROP_VARIANTS`, `MODAL_PANEL_VARIANTS`, `TOAST_VARIANTS`, `getFeedItemTransition` (`src/lib/motion/tokens.ts`)
  - `MotionProvider` (`src/components/motion/motion-provider.tsx`), `MotionPage`, `MotionFeedItem`, `SmoothImage` (`src/components/motion/primitives.tsx`)
  - `ToastViewport` (`src/components/ui/toast.tsx`), `PostCard` (`React.memo`, `src/components/posts/post-card.tsx`), `loadFeed` + `requestIdRef` (`src/app/(app)/page.tsx`), `loadPapers` + `requestIdRef` (`src/app/(app)/research/page.tsx`)
- **Why each change was made**:
  - Used `LazyMotion` (`domAnimation`, `strict`) + `m.*` rather than full `motion.*` to minimize client JS bundle size while preserving `MotionConfig reducedMotion="user"`.
  - Isolated `ToastViewport` state via a subscription ref instead of storing `toasts` inside `ToastProvider` so showing/dismissing toasts never re-renders `AppShell` or active feed pages.
  - Replaced `backdrop-blur-[2px]` on `ClubCard` emoji pills and `animate-pulse` on `Skeleton` with opaque translucent backing and a `transform`-based shimmer to avoid extra compositor blur/paint passes.
  - Separated mount-only profile/official queries from category queries and added `requestIdRef` guards on `/` and `/research` to prevent stale out-of-order responses during rapid chip switching.
- **Verification**:
  - Live browser QA via `next start` (`http://localhost:3000`) on desktop (`1280x800`) and mobile (`390x844`): verified `/login`, authenticated flow (`student1@zenithschool.ai`), Home, Clubs, Research, Notifications, Create, Profile, `/rules`, rapid chip clicks, account popover, and Report modal open/close with zero console/page errors.
  - `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 after the final stale-request-guard edits (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: `prefers-reduced-motion` runtime emulation and Chrome DevTools CPU-throttled frame-timing traces were not captured directly inside the sandboxed webview browser tool (`page.emulateMedia()` unsupported); recommend checking Chrome DevTools Performance tab with 4x CPU throttle and Rendering -> Emulate CSS media feature `prefers-reduced-motion` locally.


### Step 24: post Like/Unlike system (`0008_post_likes.sql` + `LikeButton`)
- **Date and time**: 2026-12-02 23:41 IST
- **Task / prompt**: Implement a complete, production-quality, race-safe, idempotent Like/Unlike system for posts on ORANGE using Supabase and existing architecture.
- **Summary**: Created `supabase/migrations/0008_post_likes.sql` adding `public.post_likes` (`PRIMARY KEY (post_id, user_id)`), `public.posts.like_count`, atomic `sync_post_like_count()` (`SECURITY DEFINER`) and `protect_post_like_count()` triggers, strict RLS policies (`post_likes_select_visible`, `post_likes_insert_authenticated`, `post_likes_delete_own`), computed field `viewer_has_liked(public.posts)` for single-query feed loading, and explicit idempotent `like_post(uuid)` / `unlike_post(uuid)` RPCs (`SECURITY INVOKER` + `auth.uid()` with `#variable_conflict use_column`). Added `like_count` and `viewer_has_liked` to `PostWithRelations`, `POST_SELECT` in `src/lib/posts/client-queries.ts`, and `src/app/(app)/admin/posts/page.tsx`. Created `likePost` / `unlikePost` server actions in `src/lib/posts/like-actions.ts` and `LikeButton` in `src/components/posts/like-button.tsx` with immediate optimistic updates, per-post intent-coalescing serialization for rapid clicks, error rollback, and WCAG 4.5:1 contrast. Integrated `LikeButton` into `PostCard` (`src/components/posts/post-card.tsx`), covering Home, Club detail, Profile, and Notifications pages. Removed a transient client-side `isAuthenticated` block in `LikeButton` discovered during browser QA so clicks immediately after login/navigation succeed while server actions + RLS enforce auth.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0008_post_likes.sql`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/like-actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/like-button.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts` (added `like_count` and `viewer_has_liked` to `PostWithRelations`)
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts` (added `like_count` and `viewer_has_liked` to `POST_SELECT`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/page.tsx` (added `like_count` and `viewer_has_liked` to query `select`)
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx` (rendered `LikeButton` in `<footer>`)
  - `/Users/aaryanvijay/Desktop/Orange/docs/DATABASE.md` (documented `post_likes`, `posts.like_count`, triggers, RLS, computed field, and RPCs)
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - DB (`0008_post_likes.sql`): `public.posts.like_count`, `public.post_likes` (`PK (post_id, user_id)`), `post_likes_user_post_idx`, `post_likes_force_created_at`, `public.sync_post_like_count()`, `post_likes_sync_count`, `public.protect_post_like_count()`, `posts_protect_like_count`, `post_likes_select_visible`, `post_likes_insert_authenticated`, `post_likes_delete_own`, `public.viewer_has_liked(public.posts)`, `public.like_post(uuid)`, `public.unlike_post(uuid)`.
  - App: `LikeMutationResult`, `mutatePostLike`, `likePost`, `unlikePost` (`src/lib/posts/like-actions.ts`); `LikeButton`, `LikeButtonProps` (`src/components/posts/like-button.tsx`); `PostWithRelations` (`src/types/database.ts`).
- **Why each change was made**:
  - Used `PRIMARY KEY (post_id, user_id)` + `INSERT ... ON CONFLICT (post_id, user_id) DO NOTHING` and `DELETE WHERE pl.post_id = ... AND pl.user_id = auth.uid()` in explicit `like_post` / `unlike_post` RPCs instead of a naive toggle endpoint so overlapping or concurrent requests never duplicate rows or invert state.
  - Maintained `posts.like_count` via `SECURITY DEFINER` triggers with `protect_post_like_count()` blocking direct edits, plus `viewer_has_liked(posts)` computed column so feeds load both counts and viewer state in 1 query with zero N+1 lookups.
  - Used a per-post intent-coalescing `while` loop in `LikeButton` (`confirmedRef`, `desiredLikedRef`, `inFlightRef`) so rapid clicks update UI immediately without drifting counts and roll back cleanly on failure, without blocking clicks during client profile hydration.
- **Verification**:
  - Live Supabase DB/API script verified Scenarios 1, 2, 2b (`23505` PK duplicate check), 3 & 12 (10 concurrent `like_post` calls), 6 (unlike + repeat unlike), 7 (re-like), 8 (User B like + concurrent A & B likes), 9 (User A unlike preserving User B), 10 (unauthenticated RPC/INSERT/SELECT blocked), and 11 (cross-user insert/delete/update and direct `posts.like_count` tamper blocked).
  - Live browser QA (`http://localhost:3100` against `next start`) verified unauthenticated redirect to `/login`, immediate UI updates, page reload persistence, route navigation (`/clubs/robotics` -> `/`, plus `/profile` and `/notifications` checked), 4 rapid clicks settling cleanly, User A & User B multi-user flows, immediate click right after login before avatar initials hydrated, and error rollback (`Could not update your like right now.` toast + state restored to `1`, `aria-pressed="false"`) when server connection was refused.
  - `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero errors/warnings after the final edit.
- **Manual steps required**: None for Like/Unlike (`0005` and `0008` applied in Supabase). `0007_link_safety.sql` remains `PENDING MANUAL` if not yet run.
- **Known issues or follow-ups**: `/notifications` had 0 official posts and `/profile` had 0 posts for `student1`/`student2` during browser QA, so `LikeButton` rendering on those two routes is verified via shared `PostCard` + `POST_SELECT` usage rather than live post rows on those screens. Also `HomePage` "Latest Official" 3-card summary strip displays summary cards without `LikeButton` (full official posts appear immediately below in the feed and in `/notifications`).


### Step 25: full emerald-glass & light mode UI redesign (`orange_frontend_preview (5).html`)
- **Date and time**: 2026-12-03 09:56 IST
- **Task / prompt**: Implement the UI design from `orange_frontend_preview (5).html` across the entire ORANGE website while keeping existing `LikeButton` functionality intact, populating `Discover` with real media/video posts + Clubs/Research fallback, and designing an optimal sidebar.
- **Summary**: Updated `SPEC.md` §Design and transformed ORANGE's entire visual system to the dark-first emerald glass (`#17251f`, frosted glass `backdrop-filter: blur(22px)`, radial ambient glow, subtle dot grid) and warm cream light (`#f5eee5`) dual theme. Built `ThemeProvider` (`src/components/theme/theme-provider.tsx`) and `BrandWordmark` (`src/components/ui/brand-wordmark.tsx`); bridged semantic Tailwind tokens in `globals.css` so existing components—including `LikeButton` (left untouched)—adapt across both themes; redesigned `AppShell` with a desktop 2-card sidebar (Brand card + Primary Routes + Channels quick-filters), glass topbar (Bell, Theme toggle, Avatar menu), and floating mobile bottom pill with elevated `+` Create button; redesigned `HomePage` with Welcome + dynamic date chip, `What's New` horizontal Official track, `Daily Posts`, and a real-data `Discover` column (`fetchDiscoverHighlightsClient` prioritizing photo/video posts and falling back to Clubs & Research papers); and updated all UI kit components (`Card`, `Badge`, `Button`, `Avatar`, `Dialog`, `Toast`, `TextField`, `Select`, `EmptyState`, `ErrorState`, `ClubCard`, `ClubAppearanceFields`, `ResearchManager`) and routes (`/clubs`, `/clubs/[slug]`, `/research`, `/research/add`, `/create`, `/notifications`, `/profile`, `/admin/*`, `/login`, `/onboarding`, `/rules`, `not-found.tsx`).
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/theme/theme-provider.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/brand-wordmark.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/SPEC.md` (updated `## Design` section)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`, `layout.tsx`, `manifest.ts`, `not-found.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/index.ts`, `card.tsx`, `badge.tsx`, `button.tsx`, `avatar.tsx`, `dialog.tsx`, `toast.tsx`, `text-field.tsx`, `select.tsx`, `empty-state.tsx`, `error-state.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/admin/admin-tabs.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-card.tsx`, `club-appearance-fields.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts` (added `DiscoverHighlightItem` and `fetchDiscoverHighlightsClient`)
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`, `clubs/page.tsx`, `clubs/[slug]/page.tsx`, `research/page.tsx`, `research/add/page.tsx`, `create/page.tsx`, `create/create-post-form.tsx`, `notifications/page.tsx`, `profile/page.tsx`, `admin/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/login/page.tsx`, `login/login-form.tsx`, `onboarding/page.tsx`, `onboarding/onboarding-form.tsx`, `rules/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `ThemeProvider`, `useTheme`, `ThemeMode` (`src/components/theme/theme-provider.tsx`) — Dark/light theme state + `localStorage` + `meta[name="theme-color"]` sync.
  - `BrandWordmark` (`src/components/ui/brand-wordmark.tsx`) — Stylized `ORANGE` wordmark with orange-gradient `O` + leaf `::after`.
  - `SidebarNavList` (`src/components/shell/app-shell.tsx`) — Primary routes + `Channels` quick-filters inside `<Suspense>`.
  - `DiscoverHighlightItem`, `fetchDiscoverHighlightsClient` (`src/lib/posts/client-queries.ts`) — Real-data Home `Discover` feed query.
  - `formatShortUpperDate` (`src/components/posts/post-card.tsx`, `src/app/(app)/page.tsx`) — Uppercase `MMM DD` date badge formatter.
- **Why each change was made**:
  - Bridged semantic CSS tokens (`--color-cream`, `--color-peach`, `--color-ink`, `--color-muted`, `--color-accent-text`, etc.) between `:root` (dark emerald glass) and `:root.light` (warm cream) so `LikeButton` (`src/components/posts/like-button.tsx`) and `like-actions.ts` stayed 100% unmodified while matching the new design in both themes.
  - Replaced `orange_frontend_preview (5).html`'s hardcoded Unsplash Discover cards with `fetchDiscoverHighlightsClient()` so `Discover` always surfaces real campus media/video posts, clubs, or research papers from Supabase.
  - Grouped desktop sidebar navigation into `Home / Clubs / Research / Create (/ Admin)` plus `Channels` (`Official`, `Projects`, `Creative`, `Campus`, `Fun`) while keeping inline mobile category chips inside `Daily Posts` so filtering works seamlessly on both desktop and mobile (`<= 768px`).
- **Verification**:
  - `npm run lint`, `npm run typecheck`, and `npm run build` passed with zero warnings/errors (`22/22` routes built).
  - Live browser QA against `next start` (`http://localhost:3100`) on desktop (`1440×900`) and mobile (`390×844`) verified `/login`, sign-in (`student1@zenithschool.ai`), `/`, Dark <-> Light theme toggle, `LikeButton` toggle (`0 -> 1 -> 0`), `/clubs`, `/research`, `/create`, `/notifications`, `/profile`, and `/rules` with zero console errors and zero horizontal overflow.
- **Manual steps required**: None for UI redesign (`0007_link_safety.sql` remains `PENDING MANUAL` if not yet executed in Supabase).
- **Known issues or follow-ups**: In the live dev DB during QA, 0 official posts and 0 media posts existed, so `What's New` stayed hidden until official posts are published and `Discover` displayed the real `Clubs` fallback card (`Robotics`). Also `/admin/*` UI was verified via build and shared token audit (test account was `student` role).


### Step 25.1: development-only Official posts seed script (`What's New`)
- **Date and time**: 2026-12-03 10:04 IST
- **Task / prompt**: Create a few `What's New` (Official) posts so the Home `What's New` strip is populated.
- **Summary**: Created `supabase/seed_official_posts.sql` (development-only `DO $$` block) inserting 3 `live` Official posts (`is_official = true`, `category = 'official'`, `visibility = 'home'`) authored by the earliest `admin`/`faculty` profile (or earliest profile fallback).
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/seed_official_posts.sql`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**: None in app code or migrations (dev-only seed script).
- **Why each change was made**: Placed in `supabase/seed_official_posts.sql` instead of `supabase/migrations/` so sample data is never applied to production.
- **Verification**: Ran `npm run lint`, `npm run typecheck`, and `npm run build`.
- **Manual steps required**: Run `supabase/seed_official_posts.sql` in the Supabase SQL Editor and refresh `/`.
- **Known issues or follow-ups**: None.


### Step 26: admin Pin/Unpin and Remove any post from feeds and `/admin/posts`
- **Date and time**: 2026-12-03 10:12 IST
- **Task / prompt**: Allow admins to remove any post and pin/unpin any post.
- **Summary**: Added `togglePostPin(postId, nextPinned)` server action in `src/app/(app)/admin/actions.ts` (guarded by `requireAdminAction()`), added `currentUserRole?: Role` to `PostCard` (`src/components/posts/post-card.tsx`) so admins see `Pin post` / `Unpin post` and `Remove post` (with confirmation dialog calling `moderatePost(postId, "remove")`) in the `...` menu on any post across Home, Clubs, Notifications, and Profile, and added a `Pin` / `Unpin` button on `/admin/posts` (`posts-client.tsx`).
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/posts-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`, `clubs/[slug]/page.tsx`, `notifications/page.tsx`, `profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `togglePostPin` (`src/app/(app)/admin/actions.ts`) — Admin-guarded server action toggling `posts.is_pinned`.
  - `PostCard` (`currentUserRole`, `handleTogglePin`, `handleAdminRemove`, `src/components/posts/post-card.tsx`) — In-feed admin Pin/Unpin and Remove controls.
  - `AdminPostsClient` (`handleTogglePin`, `src/app/(app)/admin/posts/posts-client.tsx`) — Pin/Unpin button in `/admin/posts`.
- **Why each change was made**:
  - Reused `moderatePost(postId, "remove")` instead of hard-deleting so admin removals stay consistent with `/admin/posts` moderation and `posts_update_admin` RLS.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 27: unified topbar greeting & user profile pill
- **Date and time**: 2026-12-03 10:32 IST
- **Task / prompt**: Remove the empty space in the desktop topbar and combine the greeting + date + user name/role pill into the topbar inspired by the reference screenshot.
- **Summary**: Moved the `"Welcome back, <FirstName>"` greeting and dynamic date subtitle (`"<Weekday>, <Day> <Month> · here's what's happening at Zenith."`) into the left side of the desktop topbar in `src/components/shell/app-shell.tsx`, added the user's full name, role, and chevron next to the topbar avatar, and removed the duplicate welcome section from `src/app/(app)/page.tsx` so `What's New` starts directly below the topbar.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `AppShell` (`src/components/shell/app-shell.tsx`) — Unified desktop topbar with left-aligned greeting/date and right-aligned Bell, Theme toggle, and Avatar + Name + Role menu trigger.
- **Why each change was made**:
  - Eliminates the empty left/center topbar void and duplicate greeting block below it, giving more above-the-fold room for `What's New` and `Daily Posts`.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 28: remove Fun section from UI and merge into Campus
- **Date and time**: 2026-12-03 10:35 IST
- **Task / prompt**: Remove the `Fun` section from the website since `Campus` serves that purpose.
- **Summary**: Removed `Fun` from sidebar channels (`src/components/shell/app-shell.tsx`), Home category chips (`src/lib/posts/format.ts`, `src/app/(app)/page.tsx`), Create Post category options and validation (`src/app/(app)/create/create-post-form.tsx`, `actions.ts`), and Admin post category filter (`src/app/(app)/admin/posts/posts-client.tsx`). Kept `fun` in `PostCategory` and mapped `CATEGORY_LABELS.fun` to `"Campus"` so any older DB rows remain safe without breaking rendering. Updated `SPEC.md` item 12.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/SPEC.md`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/format.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/posts-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `FEED_CHANNELS` (`src/components/shell/app-shell.tsx`), `FEED_FILTER_CHIPS`, `CATEGORY_LABELS` (`src/lib/posts/format.ts`), `VALID_CATEGORIES` (`src/app/(app)/page.tsx`, `src/app/(app)/create/actions.ts`), `BASE_CATEGORIES` (`src/app/(app)/create/create-post-form.tsx`).
- **Why each change was made**:
  - Kept `"fun"` in the DB constraint and `PostCategory` union with `"Campus"` display mapping instead of running a destructive DB migration on existing rows.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 29: open desktop header hierarchy (remove topbar glass box & enlarge greeting)
- **Date and time**: 2026-12-03 10:40 IST
- **Task / prompt**: Remove the desktop glass box from the top header and enlarge the `"Good morning, <Name>"` heading to establish clear typographic hierarchy above the cards below.
- **Summary**: Added `.mobile-glass-bar` (`@media (max-width: 767px)`) in `src/app/globals.css` so `<header>` in `AppShell` (`src/components/shell/app-shell.tsx`) renders as a compact glass bar on mobile (`< 768px`) and as an open, borderless header row directly on the page background on desktop (`>= 768px`), with a larger time-of-day display greeting (`26px`–`32px` bold `"Good morning / afternoon / evening, <FirstName>"`), date subtitle, and right-side Bell, Theme toggle, and Avatar + Name + Role menu trigger.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `.mobile-glass-bar` (`src/app/globals.css`) — Mobile-only header glass surface so desktop header stays open/unboxed.
  - `greeting` (`src/components/shell/app-shell.tsx`) — Time-of-day display greeting (`26px`/`32px` extrabold) above date subtitle.
- **Why each change was made**:
  - Using `@media (max-width: 767px) .mobile-glass-bar` rather than utility overrides avoids CSS specificity collisions with unlayered `.glass-panel` while preserving the framed mobile bar.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 30: custom pixelated-O ORANGE logo integration
- **Date and time**: 2026-12-03 13:42 IST
- **Task / prompt**: Add the user's uploaded ORANGE logo artwork at the top left where ORANGE appears, with the pixelated `O` + leaf made 1.3x the size of the other letters (`"range"`).
- **Summary**: Converted the user's white-background JPEG logo into a transparent PNG (`public/brand/orange-logo.png`, `761x354`) with flood-fill background and interior `O`-hole removal plus edge de-fringing, scaled the pixelated `O` and green leaf by 1.3x using nearest-neighbor resampling tightly kerned beside `"range"`, updated `BrandWordmark` to render the artwork via `next/image`, and wired responsive sizes across the desktop sidebar, mobile header, and `/login`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/public/brand/orange-logo.png`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/brand-wordmark.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/index.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/login/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `public/brand/orange-logo.png` — Transparent PNG asset (`761x354`) combining 1.3x nearest-neighbor scaled pixel `O` + leaf and glossy `"range"` lettering.
  - `BrandWordmark`, `BrandWordmarkSize`, `BrandWordmarkProps`, `SIZE_CLASSES` (`src/components/ui/brand-wordmark.tsx`) — Renders `/brand/orange-logo.png` via `next/image` (`sm`: `h-10 w-auto`, `md`: `h-14 w-auto`, `lg`: `h-16 w-auto`, `priority`).
  - `BrandWordmarkSize` (`src/components/ui/index.ts`) — Re-exported type from UI barrel.
  - `AppShell` (`src/components/shell/app-shell.tsx`) — Desktop sidebar brand card (`px-[18px]`, `<BrandWordmark size="md" />`) and mobile header (`<BrandWordmark size="sm" />`).
  - `LoginPage` (`src/app/login/page.tsx`) — Login card header (`<BrandWordmark size="md" />`).
- **Why each change was made**:
  - Extracting to a real transparent PNG with nearest-neighbor 1.3x pixel scaling preserves crisp pixel-art steps on the `O` + leaf without white halos across both dark emerald glass and light cream themes, while `next/image` keeps dimensions intrinsic (`761x354`) and avoids layout shift.
- **Verification**: Inspected `public/brand/orange-logo.png` visually; `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 31: flush edge-to-edge cards inside glass panels (desktop & mobile)
- **Date and time**: 2026-12-04 02:25 IST
- **Task / prompt**: Make post cards and other cards occupy the entire div space in which they reside (flush edge-to-edge inside outer `.glass-panel` containers, keeping padding only on section headers/chips) on both desktop and mobile.
- **Summary**: Added unlayered flush-card CSS rules (`.orange-card-flush`, `.flush-stack`, `.news-flush-grid`, `.discover-flush-grid`, `.clubs-flush-grid`) in `src/app/globals.css` so cards inside `overflow-hidden` `.glass-panel` containers span 100% width with zero side/bottom gaps, clean single-pixel outer/inner borders across 1-, 2-, and 3-column responsive grids, and no hover lift off panel edges. Added an opt-in `flush` prop to `Card`, `EmptyState`, `ErrorState`, `PostCard`, `ClubCard`, and `ResearchManager`, and updated `HomePage` (`What's New`, `Daily Posts`, `Discover`), `ClubsPage`, `ClubDetailPage`, `ResearchPage`, `NotificationsPage`, `ProfilePage`, and `/admin/*` (`AdminLayout`, `users`, `clubs`, `reports`, `posts`, `research`) to keep padding only on headers/filter bars/controls while rendering all cards edge-to-edge.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/empty-state.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/error-state.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/notifications/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/users-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/clubs-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/reports-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/posts-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/research/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `.orange-card-flush`, `.flush-stack`, `.news-flush-grid`, `.discover-flush-grid`, `.clubs-flush-grid` (`src/app/globals.css`) — Unlayered flush card border, radius, and responsive multi-column edge rules.
  - `CardProps.flush`, `Card` (`src/components/ui/card.tsx`), `EmptyStateProps.flush` (`src/components/ui/empty-state.tsx`), `ErrorStateProps.flush` (`src/components/ui/error-state.tsx`) — Opt-in edge-to-edge card rendering.
  - `PostCardProps.flush` (`src/components/posts/post-card.tsx`), `ClubCardProps.flush` (`src/components/clubs/club-card.tsx`), `ResearchManagerProps.flush` (`src/components/research/research-manager.tsx`) — Opt-in flush variants preserving standalone card styling on `/research/add` and club appearance preview.
  - `HomeFeedInner` (`src/app/(app)/page.tsx`), `ClubsPage`, `ClubDetailPage`, `ResearchHubInner`, `NotificationsPage`, `ProfilePage`, `AdminGuard`, `AdminUsersClient`, `AdminClubsClient`, `AdminReportsClient`, `AdminPostsClient`, `AdminResearchPage` — Moved `.glass-panel` padding into header/chip/control wrappers and enabled `overflow-hidden` + flush card grids/stacks.
- **Why each change was made**:
  - Placed flush border/radius/shadow overrides in unlayered CSS classes in `src/app/globals.css` rather than Tailwind utility overrides because `.orange-card` / `.orange-news-card` are unlayered and would otherwise out-rank `@layer utilities`.
  - Kept the outer `.glass-panel` wrappers with header/chip padding and stretched cards edge-to-edge inside them (instead of removing `.glass-panel` altogether or flattening posts into hairline-divided rows) per explicit user direction, preserving distinct card surfaces while eliminating the nested inset gap on desktop and mobile.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero errors or warnings (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 32: clickable image preview, upvote icon, and double-click upvote pop-up
- **Date and time**: 2026-12-04 02:35 IST
- **Task / prompt**: Make images clickable to open in a preview modal, add double-click to like functionality with an Instagram-style animated upvote pop-up, and change the like icon to an upvote icon.
- **Summary**: Created `ImagePreviewDialog` (`src/components/ui/image-preview-dialog.tsx`, exported via `src/components/ui/index.ts`) supporting backdrop/Escape close, body scroll lock, and `Open original` for remote URLs. Wired image preview into `PostCard`, standalone `Discover` photo cards (`!item.href`), and `CreatePostForm` upload previews. Updated `LikeButton` (`src/components/posts/like-button.tsx`) and Home `Discover` (`src/app/(app)/page.tsx`) from `Heart` to `ArrowBigUp` (`lucide-react`) and exposed an imperative `upvoteOnly()` handle on `LikeButton` so double-clicking or double-tapping a live `PostCard` (including over its image) upvotes without un-upvoting and triggers `UpvotePopOverlay` (compositor-animated `ArrowBigUp` burst over the image or card) while keeping single-click image preview (`240ms` disambiguation) clean.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/image-preview-dialog.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/index.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/like-button.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `ImagePreviewDialog`, `ImagePreviewDialogProps` (`src/components/ui/image-preview-dialog.tsx`, `src/components/ui/index.ts`) — Accessible full-viewport image preview modal.
  - `LikeButtonHandle`, `LikeButton`, `LikeButtonProps` (`src/components/posts/like-button.tsx`) — Switched icon to `ArrowBigUp`, added `ref`/`useImperativeHandle` `upvoteOnly()`, and updated labels/toasts to upvote terminology while keeping `like_post`/`unlike_post` RPCs intact.
  - `isDoubleClickIgnoredTarget`, `UpvotePopOverlay`, `PostCard` (`src/components/posts/post-card.tsx`) — Added single-click vs double-click image disambiguation, mouse `onDoubleClick` + touch `onPointerUp` double-tap upvote, `touch-manipulation`, and `ImagePreviewDialog` integration.
  - `HomeFeedInner` (`src/app/(app)/page.tsx`) — Switched `Discover` count icon to `ArrowBigUp` and opened `ImagePreviewDialog` on photo-only Discover cards.
  - `CreatePostForm` (`src/app/(app)/create/create-post-form.tsx`) — Made selected upload preview clickable to open `ImagePreviewDialog`.
- **Why each change was made**:
  - Used `ArrowBigUp` from `lucide-react` so both the small button/badge icon and the large pop-up arrow share identical rounded geometry and `fill="currentColor"` active states without extra SVG assets.
  - Exposed `upvoteOnly()` via `useImperativeHandle` on `LikeButton` instead of duplicating optimistic/coalescing logic in `PostCard`, guaranteeing rapid double-clicks stay race-safe and never un-upvote an already-upvoted post.
  - Added a 240 ms single-click disambiguation timer (bypassed for keyboard `detail === 0`) and touch double-tap detection with 400 ms deduplication so double-clicking/double-tapping an image triggers the upvote pop-up cleanly without opening the preview modal.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero errors or warnings (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 33: 4 standalone HTML mockups for edge-to-edge card options
- **Date and time**: 2026-12-04 02:50 IST
- **Task / prompt**: Create 4 standalone HTML mockups in `docs/` so the user can visually compare the 4 edge-to-edge card design options before changing the live Next.js app.
- **Summary**: Created `docs/edge_mockup_1_unboxed_panels.html` (unboxed section headers with full-column cards), `docs/edge_mockup_2_full_bleed_images.html` (full-bleed edge-to-edge post images inside flush cards), `docs/edge_mockup_3_mobile_full_width.html` (full-viewport-width mobile panels & cards with zero horizontal mobile margin, defaulting to the 390px mobile preview), and `docs/edge_mockup_4_zero_card_gaps.html` (zero vertical/horizontal gaps between adjacent cards with 1px seams). Each file includes cross-links to all 4 options, a Desktop / Mobile (`390px`) preview switcher, Dark / Light theme toggle, interactive upvote (`ArrowBigUp`), double-click upvote pop-up, and clickable image lightbox preview. Left all `src/` production files untouched.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_1_unboxed_panels.html`
  - `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_2_full_bleed_images.html`
  - `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_3_mobile_full_width.html`
  - `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_4_zero_card_gaps.html`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `setViewport`, `toggleTheme`, `toggleUpvote`, `doubleUpvote`, `openPreview`, `closePreview` (`docs/edge_mockup_*.html`) — Client-side preview interactions for each standalone mockup.
- **Why each change was made**:
  - Placed standalone self-contained HTML files in `docs/` (matching `current_ui_mockup.html` and `desktop_glass_mockup.html`) with inline SVG artwork instead of external image URLs so each mockup opens reliably offline and can be compared side-by-side without modifying live Next.js routes prematurely.
  - Added Desktop / Mobile (`390px`) and Dark / Light switches plus cross-file links in every mockup so all 4 options can be evaluated across both viewports and themes in one browser tab.
- **Verification**: Verified all 4 HTML files exist on disk (`33K`–`41K` each) and ran `npm run lint`, `npm run typecheck`, and `npm run build` (`22/22` routes built, exit code 0).
- **Manual steps required**: Open `/Users/aaryanvijay/Desktop/Orange/docs/edge_mockup_1_unboxed_panels.html` (and options 2–4) in a browser and pick which option(s) to apply to the live app.
- **Known issues or follow-ups**: Live `src/` styles remain at Step 31/32 until the user chooses an option from the mockups.


### Step 34: implement Option 4 — zero-gap flush cards inside glass panels
- **Date and time**: 2026-12-04 02:56 IST
- **Task / prompt**: Build the selected Option 4 (`edge_mockup_4_zero_card_gaps.html`: zero gaps between adjacent cards inside `.glass-panel` containers) in the live Next.js application.
- **Summary**: Updated unlayered CSS rules in `src/app/globals.css` (`.orange-card-flush`, `.news-flush-grid`, `.discover-flush-grid`, `.clubs-flush-grid`) so flush cards inside `overflow-hidden` `.glass-panel` containers share crisp 1px borders (`border-right: 0; border-bottom: 0; border-top: 1px` with responsive left/right/bottom completion rules for incomplete 2- and 3-column rows) without double 2px seams or outer gaps. Wired `flush` props across `Card`, `EmptyState`, `ErrorState`, `PostCard`, `ClubCard`, and `ResearchManager`, and updated `HomePage` (`What's New`, `Daily Posts`, `Discover`), `ClubsPage`, `ClubDetailPage`, `ResearchPage`, `NotificationsPage`, `ProfilePage`, and `/admin/*` (`AdminLayout`, `users`, `clubs`, `reports`, `posts`, `research`) to use `gap-0` / `space-y-0` zero-gap flush card stacks and grids.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/empty-state.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/error-state.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/notifications/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/users-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/clubs-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/reports-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/posts-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/research/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `.orange-card-flush`, `.news-flush-grid`, `.discover-flush-grid`, `.clubs-flush-grid` (`src/app/globals.css`) — Zero-gap flush card border-collapse and responsive multi-column incomplete-row border rules.
  - `Card` (`src/components/ui/card.tsx`), `EmptyState` (`src/components/ui/empty-state.tsx`), `ErrorState` (`src/components/ui/error-state.tsx`), `PostCard` (`src/components/posts/post-card.tsx`), `ClubCard` (`src/components/clubs/club-card.tsx`), `ResearchManager` (`src/components/research/research-manager.tsx`) — Opt-in `flush` prop wiring.
  - `HomeFeedInner`, `ClubsPage`, `ClubDetailPage`, `ResearchHubInner`, `NotificationsPage`, `ProfilePage`, `AdminGuard`, `AdminUsersClient`, `AdminClubsClient`, `AdminReportsClient`, `AdminPostsClient`, `AdminResearchPage` — Zero-gap flush stacks/grids (`gap-0`, `flush-stack`) inside `overflow-hidden` `.glass-panel` containers.
- **Why each change was made**:
  - Built Option 4 (`zero card gaps`) per explicit user selection after reviewing the 4 HTML mockups, keeping the outer `.glass-panel` framing with padded headers/chips while removing inter-card gaps and double borders (`border-right: 0; border-bottom: 0` with targeted edge/incomplete-row rules in unlayered CSS).
  - Kept `PostCard` double-click upvote pop-up, `ArrowBigUp` upvote icons, and `ImagePreviewDialog` intact.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero errors or warnings (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 35: eliminate mobile viewport gap around cards and panels
- **Date and time**: 2026-12-04 02:57 IST
- **Task / prompt**: Eliminate the gap between the card/panel edges and the edge of the mobile viewport.
- **Summary**: Updated `AppShell` (`src/components/shell/app-shell.tsx`) to remove mobile outer horizontal and top padding (`px-0 pt-0`), added the `.mobile-edge-shell` scope class, made the mobile `<header>` flush (`rounded-none`), and added `@media (max-width: 767px)` unlayered overrides in `src/app/globals.css` so `.mobile-edge-shell .glass-panel` drops outer corner radius and left/right borders and `.mobile-glass-bar` uses a clean bottom hairline border only. Desktop (`>= 768px`) layout remains unchanged.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `.mobile-glass-bar`, `.mobile-edge-shell .glass-panel` (`src/app/globals.css`) — Mobile-only edge-to-edge panel and topbar border/radius overrides.
  - `AppShell` (`src/components/shell/app-shell.tsx`) — Removed `px-3 pt-3` mobile outer margin and applied `mobile-edge-shell` + `rounded-none` mobile topbar.
- **Why each change was made**:
  - Removing `px-3 pt-3` on `AppShell` alone would leave `rounded-[20px]` corners and 1px side borders pinched against the phone screen edges; flattening `.glass-panel` border-radius and side borders inside `.mobile-edge-shell` below `768px` makes every card stack span 100% of the mobile viewport cleanly without altering standalone `/login`, `/onboarding`, `/rules`, or desktop views.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero errors or warnings (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 36: eliminate desktop viewport gap and make desktop panels edge-to-edge
- **Date and time**: 2026-12-04 03:01 IST
- **Task / prompt**: Eliminate the viewport gap around panels and cards on desktop (`do the same for desktop`).
- **Summary**: Promoted `.mobile-edge-shell` to `.edge-shell` across all viewports in `src/app/globals.css` and `src/components/shell/app-shell.tsx`: removed `max-w-[1540px]`, `md:w-[calc(100%-36px)]`, `lg:w-[calc(100%-64px)]`, `md:pt-5`, `lg:pt-[26px]`, and `md:pb-12` so `AppShell` spans 100% of the desktop viewport width and height with `gap-0`. Pinned the desktop sidebar flush to the top/left/bottom edges (`h-screen top-0 border-r`), aligned the brand cell and desktop topbar at `96px` with a continuous 1px bottom divider, and added unlayered `.edge-panel-border-b`, `.edge-panel-border-t`, `.edge-xl-border-r`, `.edge-xl-border-t-0`, and `.centered-form-shell` rules so `Home` (`What's New`, `Daily Posts`, `Discover`), `Clubs`, `Club Detail`, `Research`, `Notifications`, `Profile`, and `Admin` fill the full desktop canvas edge-to-edge with crisp 1px seams while `/create` and `/research/add` stay cleanly centered on desktop.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/notifications/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/add/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `.edge-shell .glass-panel`, `.edge-panel-border-b`, `.edge-panel-border-t`, `.edge-xl-border-r`, `.edge-xl-border-t-0`, `.centered-form-shell .glass-panel` (`src/app/globals.css`) — Full-bleed desktop & mobile panel border/radius rules without Tailwind v4 cascade collisions.
  - `AppShell` (`src/components/shell/app-shell.tsx`) — Full-width, full-height desktop grid (`gap-0`, pinned sidebar, `96px` header divider).
  - `HomeFeedInner`, `ClubsPage`, `ClubDetailPage`, `ResearchHubInner`, `NotificationsPage`, `ProfilePage`, `AdminGuard`, `CreatePostInner`, `AddResearchPaperPage` — Seam borders, `flex-1` full-height stretch, flush skeletons, and `.centered-form-shell` scoping.
- **Why each change was made**:
  - Keeping `.glass-panel` rounded borders with `gap-0` against the viewport edges would leave corner triangles and double borders; unlayered `.edge-shell` border rules in `src/app/globals.css` ensure exact 1px seams everywhere across desktop and mobile while keeping standalone `/login`, `/onboarding`, `/rules`, and desktop `/create`/`/research/add` form cards cleanly framed.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero errors or warnings (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 37: keep desktop Discover classic on the side (`lg:`+)
- **Date and time**: 2026-12-04 03:08 IST
- **Task / prompt**: Keep the `Discover` column in its classic rounded desktop card design (not flattened into the zero-gap edge-to-edge feed style) and keep it on the side rather than below posts on desktop.
- **Summary**: Lowered the Home 2-column grid breakpoint in `src/app/(app)/page.tsx` from `xl:` (`1280px`) to `lg:` (`1024px`) so `Discover` remains side-by-side with `Daily Posts` on laptop and desktop screens (`1024px+`). Added unlayered `@media (min-width: 1024px)` rules (`.edge-lg-border-r`, `.discover-classic-panel`, `.discover-classic-card`) in `src/app/globals.css` and wrapped the desktop `Discover` column in a sticky padded container (`lg:sticky lg:top-4`, `lg:p-4 xl:p-5`) so `Discover` renders as its original `rounded-[26px]` frosted glass panel with spaced `rounded-[19px]` cards (`lg:gap-3`, `lg:hover:-translate-y-0.5`, preserving `ArrowBigUp` count and clickable photo preview), while `Daily Posts` remains full-bleed edge-to-edge on the left and mobile keeps edge-to-edge consistency below `1024px`.
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `.edge-lg-border-r`, `.discover-classic-panel`, `.discover-classic-card` (`src/app/globals.css`) — `1024px+` unlayered rules restoring the `26px` rounded `Discover` glass panel, `19px` rounded cards, shadows, and hover border highlights.
  - `HomeFeedInner` (`src/app/(app)/page.tsx`) — Switched 2-column grid from `xl:` to `lg:`, made `Discover` sticky on the right with `lg:gap-3` cards while keeping `Daily Posts` full-bleed.
- **Why each change was made**:
  - Previously, `xl:grid-cols-[...]` (`1280px`) caused `Discover` to stack below `Daily Posts` on laptop/desktop viewports narrower than `1280px` (`1024px`–`1279px`). Switching to `lg:` (`1024px`) keeps `Discover` on the right across desktop/laptop sizes while matching `AppShell` and `discover-flush-grid` breakpoints (`max-width: 1023px`).
  - Keeping `.discover-classic-panel` and `.discover-classic-card` rules at `min-width: 1024px` in unlayered CSS cleanly overrides `.edge-shell .glass-panel` and `.orange-card-flush` on desktop without altering mobile edge-to-edge behavior.
- **Verification**: `npm run lint`, `npm run typecheck`, and `npm run build` all exited 0 with zero errors or warnings (`22/22` routes built).
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 38: collapsible, hover-peek, and resizable desktop sidebar redesign
- **Date and time**: 2026-12-04 12:46 IST
- **Task / prompt**: Redesign the desktop sidebar per `sidebar-collapsible.html` (design only: no changes to routes, links, role checks, data fetching, handlers, or props; reuse existing tokens) with expanded default, `72px` collapsed rail, hover/focus-to-peek overlay, straddling collapse/expand button (`Ctrl/Cmd+B`), resize handle (`220`–`360px` + `< 140px` collapse snap), `{ width, collapsed }` pre-paint persistence, and unchanged `< 768px` mobile navigation.
- **Summary**: Created `src/lib/sidebar/state.ts` with sizing constants (`220`–`360px`, default `252px`, rail `72px`, snap `140px`), `try/catch` `{ width, collapsed }` localStorage helpers under key `"orange-sidebar"` (ignoring any legacy `pinned` key), and `SIDEBAR_PRE_PAINT_SCRIPT`. Updated `src/app/layout.tsx` to inject `SIDEBAR_PRE_PAINT_SCRIPT` in `<head>` with `suppressHydrationWarning` on `<html>` so initial persisted width and collapsed state apply before first paint while keeping SSR and initial client hydration markup identical. Updated `src/app/globals.css` with `--rail`, `--w`, `--sidebar-peek-shadow` (`12px 0 32px rgba(0,0,0,.28)` dark / `rgba(60,40,20,.12)` light), opaque `--bg-2` sidebar surface, `data-state` (`expanded` / `collapsed` / `peek`) rules, `BrandWordmark` 48px rail scaling, opacity-only `.sidebar-fade` transitions, `#` channel styling with unread orange `#` + collapsed `.sidebar-pip` dot, `26px` right-edge toggle button, `top: 60px` resize grip, and `prefers-reduced-motion` overrides. Redesigned `AppShell` (`src/components/shell/app-shell.tsx`) using flex + fixed `<aside>` + `.sidebar-spacer` above `768px` with `.sidebar-inner` (`overflow: hidden`) inside outer `<aside>` (unclipped toggle/shadow/grip), `Create` orange CTA (`44px`/`12px`), `42px`/`10px` nav items with 3px active left bar, `#` channels driven by `unreadOfficialCount`, sidebar footer profile dropdown (`36px` avatar, `Profile`, `Community Rules`, `Logout`), desktop topbar keeping Greeting/Date + Bell + Theme toggle, and untouched mobile `< 768px` topbar/account menu and floating bottom bar.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/sidebar/state.ts`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `SIDEBAR_STORAGE_KEY`, `SIDEBAR_MIN_WIDTH`, `SIDEBAR_MAX_WIDTH`, `SIDEBAR_DEFAULT_WIDTH`, `SIDEBAR_SNAP_WIDTH`, `SIDEBAR_RAIL_WIDTH`, `SIDEBAR_STEP_PX`, `SidebarVisualState`, `SidebarPersistedState`, `DEFAULT_SIDEBAR_STATE`, `clampSidebarWidth`, `readPersistedSidebarState`, `writePersistedSidebarState`, `SIDEBAR_PRE_PAINT_SCRIPT` (`src/lib/sidebar/state.ts`) — Sidebar dimensions, `{ width, collapsed }` storage helpers, and pre-paint head script.
  - `RootLayout` (`src/app/layout.tsx`) — Injects `SIDEBAR_PRE_PAINT_SCRIPT` in `<head>` with `suppressHydrationWarning` on `<html>`.
  - `--rail`, `--w`, `--sidebar-peek-shadow`, `.sidebar-spacer`, `.sidebar-aside`, `.sidebar-inner`, `.sidebar-fade`, `.sidebar-brand`, `.sidebar-cta`, `.sidebar-nav`, `.sidebar-item`, `.sidebar-group`, `.sidebar-hash`, `.sidebar-count`, `.sidebar-pip`, `.sidebar-profile`, `.sidebar-me`, `.sidebar-menu`, `.sidebar-menu-item`, `.sidebar-toggle`, `.sidebar-toggle-icon`, `.sidebar-grip`, `body.sidebar-dragging` (`src/app/globals.css`) — Desktop (`>= 768px`) collapsible/peek/resizable sidebar styling and `prefers-reduced-motion` rules.
  - `AccountMenuItems`, `SidebarNavList`, `AppShell` (`src/components/shell/app-shell.tsx`) — Desktop collapsible sidebar state machine (`expanded`/`collapsed`/`peek`), hover/focus peek with 150ms leave delay + `armed` anti-reopen flag, `Ctrl/Cmd+B` shortcut, drag/keyboard resize handle, sidebar profile dropdown, and preserved mobile `< 768px` navigation.
- **Why each change was made**:
  - Kept initial SSR and client hydration state at `{ width: 252, collapsed: false }` while applying `data-sidebar-pre` and `--w` synchronously in `<head>` (then syncing `useLayoutEffect` before paint and enabling CSS transitions only after initial mount) instead of reading `localStorage` in `useState` directly, eliminating React hydration mismatches and FOUC simultaneously.
  - Used opaque existing surface tokens (`--bg-2` / `--modal-bg`) for the sidebar and toggle button per user direction so content scrolled behind `peek` never bleeds through and the `1px` right border never shows through the straddling toggle button.
  - Kept the mobile account menu (`md:hidden`) in `<header>` alongside the floating bottom nav so `< 768px` users retain exact existing access to `Profile`, `Community Rules`, and `Logout` while desktop moves the profile dropdown into the sidebar footer.
- **Verification**:
  - `npm run lint`, `npm run typecheck`, and `npm run build` exited 0 (`22/22` routes built).
  - Live browser verification on `http://localhost:3100` (`next start`, signed in as `student1@zenithschool.ai`) confirmed zero console errors/hydration warnings on initial load and post-collapse/resize `page.reload()`; verified default `expanded` (`252px`), click-to-collapse (`72px`, blurred toggle, `armed=false`, hidden grip), hover & Tab-focus `peek` (`252px` overlay over `72px` offset with right-edge shadow), open-menu hover retention, `Ctrl+B`/`Meta+B` toggle, pointer drag (`310px` & `<140px` snap-to-collapse), keyboard `ArrowLeft`/`ArrowRight`/`Home`/`End`, double-click reset (`252px`), dark & light themes, route navigation (`/clubs`, `/research`, `/create`, `/?category=official`, `/notifications`), and mobile (`390x844`) preservation with zero horizontal overflow. (Note: direct `localStorage.getItem` inspection inside the browser tool's worker context was unavailable, so `{ width, collapsed }` persistence was verified via pre-paint `--w` / `data-state` survival across `page.reload()` and code inspection.)
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 38.1: fix stale dev CSS, restore exact mobile parity, and eliminate React dev `<script>` warning
- **Date and time**: 2026-12-04 13:55 IST
- **Task / prompt**: Fix the broken unstyled sidebar seen on `localhost:3000`, revert `< 768px` mobile view back to exact pre-redesign parity, and fix the desktop collapsible sidebar properly.
- **Summary**: Diagnosed why `localhost:3000` (`next dev`) rendered unstyled sidebar HTML on both desktop and mobile: Turbopack's dev CSS chunk (`src_app_globals_css_css_*.single.css`) had retained an intermediate `globals.css` snapshot before `.sidebar-aside`/`.sidebar-*` rules were appended while serving the updated `app-shell.tsx` JS chunk, and `next-development.log` also showed a React `<script>` error from rendering `<script>` directly in `RootLayout` JSX. Created `src/components/shell/sidebar-pre-paint-script.tsx` using `useServerInsertedHTML` + a `useRef` guard to inject `SIDEBAR_PRE_PAINT_SCRIPT` once during SSR with zero React dev warnings, updated `src/app/layout.tsx` to render `<SidebarPrePaintScript />`, restored exact Step 37 `< 768px` mobile classes and account dropdown markup in `src/components/shell/app-shell.tsx` (`grid grid-cols-1` on mobile with `md:flex md:flex-row` on desktop, `hidden` Tailwind classes on `.sidebar-spacer`/`.sidebar-aside`), fortified desktop sidebar layout/sizing/spacing/radius/color classes with Tailwind utilities directly on JSX elements alongside the `globals.css` state rules, and triggered a fresh `next dev` CSS recompilation in `src/app/globals.css`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/sidebar-pre-paint-script.tsx`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - `SidebarPrePaintScript` (`src/components/shell/sidebar-pre-paint-script.tsx`) — Client `useServerInsertedHTML` helper replacing raw `<script>` in `RootLayout` JSX.
  - `RootLayout` (`src/app/layout.tsx`) — Renders `<SidebarPrePaintScript />` inside `<body>` instead of `<head><script ... /></head>`.
  - `AppShell`, `SidebarNavList` (`src/components/shell/app-shell.tsx`) — Restored Step 37 mobile `grid-cols-1`, mobile account dropdown markup (`md:hidden`), and `hidden` guards on `.sidebar-spacer`/`.sidebar-aside`; added Tailwind layout/color/sizing classes directly on desktop sidebar elements (removed redundant `AccountMenuItems` wrapper so mobile DOM stays identical to Step 37).
- **Why each change was made**:
  - Combining Tailwind `hidden md:flex` / `hidden md:block` and full Tailwind layout classes in `app-shell.tsx` with `globals.css` `[data-state]` / `::before` / `::after` rules ensures mobile is always hidden and desktop layout/sizing never depends solely on an unlayered dev CSS hot-reload.
  - Using `useServerInsertedHTML` in `SidebarPrePaintScript` follows Next.js 16's `use-server-inserted-html` guidance so initial SSR HTML still runs `SIDEBAR_PRE_PAINT_SCRIPT` before first paint while avoiding React 19's dev warning for JSX `<script>` elements.
- **Verification**:
  - Verified `.next/dev/static/chunks/[root-of-the-server]_*.css` and `src_app_globals_css_css_*.single.css` contain `.sidebar-aside`.
  - `npm run lint`, `npm run typecheck`, and `npm run build` exited 0 (`22/22` routes built).
  - Live browser verification on `http://localhost:3000` (`next dev`, signed in as `Aarav Sharma` / `student`) confirmed zero console errors, zero React `<script>` warnings, and zero hydration warnings; at `390x844` mobile, confirmed `.sidebar-aside`/`.sidebar-spacer` hidden, intact topbar + account dropdown + floating bottom nav, and `0` horizontal overflow (`390px` width); at `1440x900` desktop, confirmed `expanded` (`252px`), click-to-collapse (`72px`), hover `peek` (`252px` over `72px` offset), drag resize (`300px` persisted across reload), double-click reset (`252px`), and `Control+b` toggle.
- **Manual steps required**: None.
- **Known issues or follow-ups**: None.


### Step 39: profile picture upload, preview, replace, and remove
- **Date and time**: 2026-12-06 13:57 IST
- **Task / prompt**: Implement a complete profile picture feature in ORANGE (upload from device, preview before saving, replace, remove, persistent Supabase Storage, fallback avatar, validation/error handling, strict auth/storage RLS, and rendering across all user identity surfaces).
- **Summary**: Created `supabase/migrations/0009_avatars.sql` configuring the `avatars` storage bucket (`public = true`, 2 MB limit, PNG/JPEG/WebP), strict `<auth.uid()>/<filename>` `storage.objects` policies, and `profiles_avatar_url_check` constraint. Enhanced `src/lib/posts/image.ts` with magic-byte header validation, 15 MB raw ceiling, empty-file check, and centered 1:1 square compression (`<= 512 px`, `<= 512 KB`, stripping EXIF metadata). Upgraded `Avatar` (`src/components/ui/avatar.tsx`) to render profile pictures via `next/image` with `onError` initials gradient fallback (`xs`, `sm`, `md`, `lg`, `xl` sizes). Built `updateProfileAvatar` and `removeProfileAvatar` server actions (`src/app/(app)/profile/actions.ts`), `AvatarEditorDialog` (`src/components/profile/avatar-editor-dialog.tsx`) with drag-and-drop, live dual preview before saving, replace, and inline-confirmed remove, plus `src/lib/auth/profile-events.ts` for immediate `AppShell` synchronization. Wired `avatar_url` across `ProfilePage`, `AppLayout`, `AppShell`, `PostCard`, Home `Discover`, `/clubs/[slug]` (`Run by:`), `/admin/users`, `/admin/posts`, `/admin/reports`, and `/admin/clubs`. Updated `SPEC.md` and `docs/DATABASE.md`.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0009_avatars.sql`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/profile/avatar-editor-dialog.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/auth/profile-events.ts`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/SPEC.md`
  - `/Users/aaryanvijay/Desktop/Orange/docs/DATABASE.md`
  - `/Users/aaryanvijay/Desktop/Orange/src/types/database.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/image.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/avatar.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/clubs/[slug]/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/users/users-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/posts/posts-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/reports/reports-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/admin/clubs/clubs-client.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - DB (`0009_avatars.sql`): `avatars` bucket (`public = true`, 2 MB, PNG/JPEG/WebP), `avatars_select_public`, `avatars_insert_own_folder`, `avatars_update_own_folder`, `avatars_delete_own_folder`, `profiles_avatar_url_check` constraint on `public.profiles`.
  - Image & sync helpers: `MAX_RAW_IMAGE_BYTES`, `AVATAR_IMAGE_OPTIONS`, `validateImageFile`, `validateImageMagicBytes`, `compressImageInBrowser` (`src/lib/posts/image.ts`); `emitProfileAvatarUpdated`, `subscribeProfileAvatarUpdated` (`src/lib/auth/profile-events.ts`).
  - Types & queries: `PostAuthorSummary.avatar_url`, `ClubWithAdmins.admins` (`src/types/database.ts`); `POST_SELECT`, `fetchClubBySlugClient`, `DiscoverHighlightItem`, `fetchDiscoverHighlightsClient` (`src/lib/posts/client-queries.ts`).
  - Server actions: `extractAvatarStoragePath`, `updateProfileAvatar`, `removeProfileAvatar` (`src/app/(app)/profile/actions.ts`).
  - UI components & pages: `Avatar`, `AvatarSize` (`src/components/ui/avatar.tsx`); `AvatarEditorDialog`, `AvatarEditorDialogProps` (`src/components/profile/avatar-editor-dialog.tsx`); `ProfilePage` (`src/app/(app)/profile/page.tsx`); `AppLayout`, `AppShell`, `PostCard`, `HomeFeedInner`, `ClubDetailPage`, `AdminUsersPage`, `UsersClient`, `AdminPostsPage`, `AdminPostsClient`, `AdminReportsPage`, `ReportsClient`, `AdminClubsPage`, `ClubsClient`.
- **Why each change was made**:
  - Used unique immutable `<userId>/<uuid>.<ext>` object paths with post-update cleanup of the previous object instead of overwriting a fixed filename (`avatar.png`) so browsers and `next/image` immediately reflect replacements without stale caches and failed updates never delete a user's existing photo.
  - Added magic-byte inspection and `<canvas>` 1:1 re-encoding so disguised non-image files are rejected and EXIF/GPS metadata is stripped before upload.
  - Verified storage existence (`storage.from("avatars").list`) in `updateProfileAvatar` and added `profiles_avatar_url_check` in Postgres so direct REST calls cannot point `avatar_url` outside the user's own `avatars/<id>/` folder.
  - Kept `isClubPost` (`as_club = true`) posts displaying the club initials avatar rather than the author's personal `avatar_url` so posting as a club does not reveal the author's personal identity.
  - Kept comments unbuilt because comments remain explicitly out of scope in `SPEC.md`.
- **Verification**:
  - `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` exited 0 (`22/22` routes built).
  - Live browser QA against `next start` (`http://localhost:3100`, signed in as `student1@zenithschool.ai`) verified: default fallback `AS` initials avatar on `/profile` and sidebar footer, spoofed `fake-avatar.png` rejection (`"This file does not appear to be a valid PNG, JPEG, or WebP image."`), valid `avatar-valid.png` compression (`"Optimized: 592 B"`), dual `"Preview — not saved yet"` rendering before saving, `"Discard preview"` reset, graceful storage error mapping (`"Profile picture storage is not configured yet. Please run migration 0009_avatars.sql in Supabase."`) when `avatars` bucket is not yet created in Supabase, and mobile (`390x844`) responsive rendering on `/profile` and `/` with 0 console errors and 0 horizontal overflow.
- **Manual steps required**:
  - `PENDING MANUAL` — Run `supabase/migrations/0009_avatars.sql` in the Supabase SQL Editor, then test uploading, replacing, and removing a profile picture live on `/profile` (including verifying reload persistence and visibility in sidebar/header, Home feed, Club detail, and Admin views).
- **Known issues or follow-ups**:
  - Live persistence (`Save photo` upload -> DB write -> reload -> replace -> remove) against Supabase could not complete until the user executes `supabase/migrations/0009_avatars.sql` in the Supabase SQL Editor.


### Step 40: centralized Theme & Appearance system with `Obsidian Orange` preset
- **Date and time**: 2026-12-06 14:25 IST
- **Task / prompt**: Read `/Users/aaryanvijay/Downloads/obsidian_orange_theme_specification.md` and implement a centralized **Theme & Appearance** feature in ORANGE with Profile preset selection & previews, independent Light and Dark mode defaults, centralized CSS token management, cross-session/device persistence, and one-place future theme expansion.
- **Summary**: Built a single centralized theme engine in `src/lib/themes/types.ts` and `src/lib/themes/registry.ts` defining `Emerald Glass` (preserved default dark), `Obsidian Orange` (Direction 2 high-contrast OLED dark from `obsidian_orange_theme_specification.md`), and `Warm Cream` (preserved default light). Implemented `ThemePrePaintScript` (`useServerInsertedHTML` injecting the generated `:root[data-theme="<id>"]` stylesheet and zero-FOUC inline script), upgraded `ThemeProvider` (`src/components/theme/theme-provider.tsx`) to manage independent `darkThemeId` & `lightThemeId` defaults, temporary full-app live preview, multi-tab storage sync, and Supabase hydration/fallback. Removed `:root.light` cascade traps and hardcoded palette colors across `src/app/globals.css`, `AppShell`, UI kit components (`Avatar`, `Badge`, `Button`, `Dialog`, `ImagePreviewDialog`, `TextField`, `Select`, `Toast`), `PostCard`, `HomePage`, `ResearchPage`, `CreatePostForm`, `AdminTabs`, `ClubCard`, `LoginForm`, and `OnboardingForm`. Added `supabase/migrations/0010_theme_preferences.sql`, validated Server Actions (`saveThemePreferences`, `saveThemeModePreference`), resilient client loader (`fetchCurrentThemePreferencesClient`), and `ThemePreferencesPanel` inside `/profile` with automatic token-driven miniature UI previews, live full-app preview banner, and independent Dark/Light preset assignment.
- **Files created**:
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/themes/types.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/themes/registry.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/theme/theme-pre-paint-script.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/theme-actions.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/profile/theme-preferences-panel.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/supabase/migrations/0010_theme_preferences.sql`
- **Files modified**:
  - `/Users/aaryanvijay/Desktop/Orange/SPEC.md`
  - `/Users/aaryanvijay/Desktop/Orange/docs/DATABASE.md`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/globals.css`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/layout.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/profile/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/research/page.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/(app)/create/create-post-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/login/login-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/app/onboarding/onboarding-form.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/lib/posts/client-queries.ts`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/theme/theme-provider.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/shell/app-shell.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/admin/admin-tabs.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/clubs/club-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/posts/post-card.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/research/research-manager.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/avatar.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/badge.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/button.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/dialog.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/image-preview-dialog.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/select.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/text-field.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/src/components/ui/toast.tsx`
  - `/Users/aaryanvijay/Desktop/Orange/work_done.md`
- **Objects / symbols / DB items created or changed**:
  - Theme contracts & registry (`src/lib/themes/types.ts`, `src/lib/themes/registry.ts`): `ThemeMode`, `ThemeId`, `ThemeTokens`, `ThemePreset`, `ThemePreferences`, `THEME_PRESETS`, `DEFAULT_THEME_PREFERENCES`, `getThemePreset`, `getThemesByMode`, `isValidThemeMode`, `isValidThemeForMode`, `normalizeThemePreferences`, `resolveActiveThemePreset`, `buildThemeCssVars`, `generateThemeStylesheet`, `readPersistedThemePreferences`, `writePersistedThemePreferences`, `buildThemePrePaintScript`.
  - Pre-paint & provider (`src/components/theme/theme-pre-paint-script.tsx`, `src/components/theme/theme-provider.tsx`): `ThemePrePaintScript`, `THEME_REGISTRY_STYLE_ID`, `ThemeProvider`, `useTheme`, `ThemeSelectOptions`, `ThemeUpdateResult`.
  - DB & actions (`supabase/migrations/0010_theme_preferences.sql`, `src/app/(app)/profile/theme-actions.ts`, `src/lib/posts/client-queries.ts`): `public.profiles.theme_mode`, `public.profiles.dark_theme_id`, `public.profiles.light_theme_id`, `saveThemePreferences`, `saveThemeModePreference`, `fetchCurrentThemePreferencesClient`.
  - UI components: `ThemePreferencesPanel` (`src/components/profile/theme-preferences-panel.tsx`), `BadgeVariant` (`project`, `creative`, `research`, `campus` in `src/components/ui/badge.tsx`), `CATEGORY_BADGE_VARIANTS` (`src/components/posts/post-card.tsx`), `.mobile-bottom-dock` (`src/app/globals.css`), `AppLayout`, `AppShell`, `ProfilePage`.
- **Why each change was made**:
  - Generated both `:root[data-theme="<id>"]` CSS blocks and the pre-paint `<script>` directly from `THEME_PRESETS` in `src/lib/themes/registry.ts` (and removed `:root.light` from `globals.css`) rather than maintaining duplicated CSS theme blocks by hand, so adding any future theme in `THEME_PRESETS` updates CSS variables, FOUC prevention, Server Action validation, and Profile live previews with zero edits to other files.
  - Used a slug format check (`^[a-z0-9-]+$`) in `0010_theme_preferences.sql` and authoritative preset validation in `saveThemePreferences` rather than a hardcoded Postgres enum/allowlist so future theme additions in TypeScript never require schema migrations.
  - Queried theme columns in a dedicated `fetchCurrentThemePreferencesClient()` helper instead of modifying `fetchCurrentProfileClient()` so auth/onboarding continues working smoothly even before `0010_theme_preferences.sql` is executed manually.
  - Added both miniature UI previews inside every preset card and a temporary full-app `Preview` mode (which resets automatically on leaving `/profile`) so users can inspect themes clearly before committing.
- **Verification**:
  - `npx next typegen`, `npm run lint`, `npm run typecheck`, and `npm run build` exited 0 (`22/22` routes built).
  - Live browser QA against `next start` (`http://localhost:3100`, signed in as `student1@zenithschool.ai`) verified: `/profile` Theme & Appearance section (`Emerald Glass`, `Obsidian Orange`, `Warm Cream`), live `Preview` + `Exit preview` restoring `emerald-glass`, `Apply` setting `data-theme="obsidian-orange"` (`#0A0A0A` base, `#070708` rail, `#141414` surfaces, `#FF7A00` primary) and surviving `page.reload()`, independent Light (`warm-cream`) <-> Dark (`obsidian-orange`) mode toggling via the topbar button, zero console/hydration errors across `/`, `/clubs`, `/research`, `/notifications`, `/create`, and `/profile`, and responsive `390x844` mobile layout with `0` horizontal overflow (`390px` width) and `#070708` / `#FF7A00` mobile bottom dock. Observed expected Supabase HTTP `400` (`column profiles.theme_mode does not exist`) prior to manual execution of `0010_theme_preferences.sql`, handled gracefully with local fallback and user notice.
- **Manual steps required**:
  - `PENDING MANUAL` — Run `supabase/migrations/0010_theme_preferences.sql` in the Supabase SQL Editor, then verify selecting Light/Dark presets on `/profile` persists across a second device or fresh browser session.
- **Known issues or follow-ups**:
  - Cross-device Supabase persistence awaits manual execution of `supabase/migrations/0010_theme_preferences.sql` (and `0009_avatars.sql` from Step 39 remains pending if not yet executed).
