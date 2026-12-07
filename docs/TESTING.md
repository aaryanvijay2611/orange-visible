# ORANGE Manual Testing Matrix

Use this checklist to verify permissions, feeds, responsive layout, and image uploads across all five user states before launch.

---

## 1. Signed Out

| Check | Steps | Expected Result |
| --- | --- | --- |
| Home redirect | Visit `/` while signed out | Redirected to `/login` |
| Protected routes | Visit `/clubs`, `/create`, `/profile`, `/notifications`, `/research`, `/admin` | Redirected to `/login` |
| Public assets | Visit `/manifest.webmanifest` and `/robots.txt` | Returns JSON manifest and `Disallow: /` without redirecting to `/login` |
| Unknown route | Visit `/does-not-exist` | Renders custom 404 page (or redirects to `/login` if guarded) |
| Non-college email | Enter `user@gmail.com` on `/login` | Blocked client-side and by `handle_new_user` trigger in DB |
| Lookalike domain | Enter `user@fakezenithschool.ai` | Blocked by domain check (`@` + configured domain) |

---

## 2. Student

| Check | Steps | Expected Result |
| --- | --- | --- |
| Onboarding gate | Sign in as a new student and visit `/` before completing onboarding | Redirected to `/onboarding` until full name (2–60 chars) and rules checkbox are saved |
| Edit own profile | Complete `/onboarding`, then visit `/profile` | Name, `Student` role badge, bio, interests, and own posts display; role cannot be changed |
| Home-only post | Create post with destination `Home feed only` (`visibility = 'home'`, no club) | Appears on `/`, never appears on any `/clubs/[slug]` page |
| Club-only post | Visit `/clubs/[slug]`, click `Post in this club` (`visibility = 'club'`) | Appears on `/clubs/[slug]`, never appears on `/` home feed |
| Both-destination post | Create post with destination `Both home feed and club` (`visibility = 'both'`) | Appears on both `/` and `/clubs/[slug]` |
| Cannot post as club | Open `/create` and select a club | `Post as club` toggle is not shown; direct API insert with `as_club = true` fails RLS |
| Cannot post Official / Pin | Open `/create` | `Official` category and `Pin post` toggle are not available; direct API insert fails RLS |
| Delete own post | Open menu (`...`) on own post -> `Delete` -> confirm | Post is deleted and removed from feed with success toast |
| Cannot delete others' posts | Open menu (`...`) on another user's post | `Delete` option is not shown; direct API delete affects 0 rows |
| Report a post once | Open menu (`...`) (or `Report` button on Fun posts) -> select reason -> submit | Toast `Thanks, we will review it.` appears |
| Duplicate report blocked | Report the same post a second time | Shows `You already reported this post` (no raw DB error) |
| Notifications bell | View top bar bell, then visit `/notifications` | Badge shows unread live official posts (`9+` for 10+); visiting `/notifications` resets badge to 0 |
| Research hub | Visit `/research` and filter by category chips | Papers render with `'Read original paper'` link; `'Add paper'` and `'Remove'` are hidden |
| Admin blocked | Visit `/admin`, `/admin/users`, `/admin/clubs`, `/admin/reports`, `/admin/posts`, `/admin/research` | Renders 404 / Not Found |
| Rate limit | Publish 10 posts within 1 hour, then attempt an 11th | 11th post fails with friendly rate-limit message |

---

## 3. Club Admin

| Check | Steps | Expected Result |
| --- | --- | --- |
| Post as administered club | Open `/create`, choose Club A (`visibility = 'club'` or `'both'`), toggle `Post as club` | Succeeds; post displays `Club` badge and club name |
| Cannot post as other club | Select Club B (not in `club_admins`) on `/create` | `Post as club` option is not shown; direct API insert with `as_club = true` fails RLS |
| Cannot post Official / Pin | Open `/create` | `Official` category and `Pin post` are unavailable |
| Admin blocked | Visit `/admin` | Renders 404 / Not Found |

---

## 4. Faculty

| Check | Steps | Expected Result |
| --- | --- | --- |
| Publish Official post | Open `/create`, choose `Official` category | Succeeds; post renders tinted card, solid `Official` badge, publisher name + `Faculty` badge, and full date/time |
| Pin post | Enable `Pin post` on `/create` | Post appears at the top of the feed with a pin marker |
| Add & remove research paper | Visit `/research` -> `Add paper` (`/research/add`) -> submit valid `https://` link; then `Remove` | Paper is added and removed with confirmation + toast |
| Invalid paper URL | Submit `javascript:alert(1)` or `ftp://example.com` on `/research/add` | Rejected with `Paper link must be a valid http:// or https:// URL.` |
| Exempt from rate limit | Publish > 10 posts in 1 hour | All succeed without hitting the student 10/hour limit |
| Admin blocked | Visit `/admin` | Renders 404 / Not Found |

---

## 5. Admin

| Check | Steps | Expected Result |
| --- | --- | --- |
| Access `/admin` | Visit `/admin` | Loads Users tab with tabs `Users`, `Clubs`, `Reports`, `Posts`, `Research` |
| Search & change user role | Search user on `/admin/users` -> change role -> confirm | Role updates with toast; attempting to change own role or demote last admin is blocked with friendly message |
| Create & edit club | Create club on `/admin/clubs` (auto-slug + editable) and edit it | Club appears in `/clubs` and `/admin/clubs` |
| Assign & remove club admin | Add a `student` as club admin, then remove them | Student is promoted to `club_admin`, and demoted back to `student` when administering no other clubs; `faculty`/`admin` roles never change |
| Moderate reports | On `/admin/reports`, test `Dismiss`, `Hide`, and `Remove` | Reports move to Resolved view; `Hide`/`Remove` updates post status so students can no longer see it |
| Moderate posts | On `/admin/posts`, filter by status/category and test `Hide`, `Remove`, `Restore`, `Retract` | `Retract` only enabled on official posts; retracted post stays visible with `Retracted` badge and blanked body/image |
| Manage research | Add and remove a paper on `/admin/research` | Same validation and behavior as `/research` |

---

## 6. Phone-Size Checks (375 px – 390 px viewport)

| Check | Steps | Expected Result |
| --- | --- | --- |
| Mobile bottom navigation | Open `/` at 375 px width | Bottom nav shows `Home`, `Clubs`, centre `Create` button, `Research`, `Profile` with no horizontal overflow |
| Tap targets | Inspect buttons, chips, nav links, and form controls on mobile | All interactive controls are at least 44 px tall/wide |
| PWA installability | Open Chrome DevTools -> Application -> Manifest | `ORANGE` manifest loads (`standalone`, `#FFF9F3` background, `#E7833D` theme, 192 & 512 icons) |
| Offline / Push check | Inspect Application -> Service Workers | No service worker or push subscription is registered |

---

## 7. Upload Tests (`post-images` bucket)

| Check | Steps | Expected Result |
| --- | --- | --- |
| Valid image compression | Select a large (> 2 MB, > 2000 px) JPEG/PNG on `/create` | Compressed in browser to `<= 1 MB` and `<= 1600 px` longest side; preview renders without layout shift |
| Supported formats | Upload `.png`, `.jpg`, `.webp` | Uploads to `<user_id>/<uuid>.<ext>` and displays cleanly in `PostCard` |
| Unsupported format | Select `.gif` or `.txt` | Rejected client-side and by `post-images` bucket `allowed_mime_types` |
| Cross-user path attack | In browser console, call `supabase.storage.from('post-images').upload('<other_uid>/hack.png', file)` | Rejected by `post_images_insert_own_folder` RLS policy |
| Oversized direct upload | In browser console, upload a > 2 MB PNG directly to `<own_uid>/big.png` | Rejected by `post-images` 2 MB `file_size_limit` |
