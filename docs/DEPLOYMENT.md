# ORANGE Production Deployment Guide

Follow these steps in order to deploy ORANGE to Vercel with Supabase and a free-tier custom SMTP email sender.

> **Security reminder**: Never commit `.env.local` or paste secret keys/API tokens into git or chat.

---

## Pre-Flight Verification (Already Checked)

- `next.config.ts` is production-ready: `images.remotePatterns` allows `https://*.supabase.co/storage/v1/object/public/**` (and any custom `NEXT_PUBLIC_SUPABASE_URL` hostname).
- `package.json` uses standard Vercel-compatible scripts: `npm run build` (`next build`) and `npm run start` (`next start`).
- Required environment variable **names** (3 total):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN`

---

## 1. Push the Repository to a New Private GitHub Repository

1. Sign in to GitHub (`https://github.com`).
2. Click **`+`** (top right) -> **New repository**.
3. Set **Repository name** to `orange` (or your preferred name), select **Private**, leave **Initialize this repository** unchecked, and click **Create repository**.
4. In your local terminal inside `/Users/aaryanvijay/Desktop/Orange`, verify `.env.local` is ignored and push your `master` branch:

```bash
git status
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/orange.git
git branch -M main
git push -u origin main
```

---

## 2. Import into Vercel & Set Environment Variables

1. Sign in to Vercel (`https://vercel.com`) using your GitHub account.
2. Click **Add New...** -> **Project**.
3. Find your private `orange` repository and click **Import**.
4. Confirm **Framework Preset** is **Next.js** (leave **Root Directory** as `./`, **Build Command** as `npm run build`, and **Output Directory** as default).
5. Expand **Environment Variables** and add these **three** variables (copy values from your local `.env.local`, applied to **Production**, **Preview**, and **Development**):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN`
   - *(Do **not** add any `SUPABASE_SERVICE_ROLE_KEY` — ORANGE never uses it in the app.)*
6. Click **Deploy** and wait for the build to succeed. Copy your live production URL (for example, `https://orange-campus.vercel.app`).

---

## 3. Update Supabase Site URL & Redirect URLs

1. Open your project in the **Supabase Dashboard** (`https://supabase.com/dashboard`).
2. Go to **Authentication** -> **URL Configuration**.
3. Set **Site URL** to your live Vercel URL:
   - `https://<your-app>.vercel.app`
4. Under **Redirect URLs**, click **Add URL** and add:
   - `https://<your-app>.vercel.app/**`
   - *(Optional, for Vercel preview branches)* `https://*-<your-vercel-team>.vercel.app/**`
   - Keep `http://localhost:3000/**` if you still test locally.
5. Click **Save changes**.

---

## 4. Set Up a Free-Tier Custom Email Sender (SMTP) in Supabase

Supabase's built-in email sender has a very low hourly rate limit. Configure a free-tier SMTP provider (such as **Resend**, which offers 3,000 free emails/month) before inviting students:

1. Create a free account at `https://resend.com` and verify your sending domain (or use Resend's onboarding/verified domain for testing).
2. In Resend, go to **API Keys** -> **Create API Key** (permission: **Sending access**) and copy the key once.
3. In the **Supabase Dashboard**, go to **Project Settings** -> **Authentication** -> **SMTP Settings**.
4. Toggle **Enable Custom SMTP** **ON** and fill in:
   - **Sender email**: `noreply@<your-verified-domain>`
   - **Sender name**: `ORANGE`
   - **Host**: `smtp.resend.com`
   - **Port number**: `465`
   - **Username**: `resend`
   - **Password**: *(paste your Resend API key)*
5. Click **Save changes**.
6. **Send a test code**:
   - Open `https://<your-app>.vercel.app/login` and sign in with a valid `@zenithschool.ai` (or your configured `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN`) email, or click **Send test email** / trigger a password reset / OTP from **Authentication** -> **Users**.
   - Confirm the email arrives from `ORANGE <noreply@<your-verified-domain>>` and contains the 6-digit `{{ .Token }}` code (or signs in cleanly).

---

## 5. Confirm Image Storage Settings on the Live Site

1. In the **Supabase Dashboard**, go to **Storage** -> **Buckets**.
2. Confirm the `post-images` bucket exists and is marked **Public** (created by `0004_storage.sql`), with a **2 MB** file size limit and allowed MIME types `image/png`, `image/jpeg`, `image/webp`.
3. On your live site (`https://<your-app>.vercel.app/create`), upload a PNG/JPEG/WEBP image and publish a post.
4. Confirm the image renders on `/` without broken image icons or layout shift (this verifies both Supabase Storage policies and `next.config.ts` `images.remotePatterns`).

---

## 6. Post-Deployment Smoke Test (On a Real Phone)

Run these quick checks on your phone against `https://<your-app>.vercel.app`:

1. **Login**: Open `/login` on your phone, sign in with a verified college email, and complete `/onboarding` if prompted.
2. **Post**: Tap the bottom-nav `+` (**Create**) button, attach a compressed photo, and publish a post to **Home feed only**. Confirm it appears on `/`.
3. **Report**: Open a post's menu (`...`) -> **Report**, pick a reason, and submit. Confirm the toast `Thanks, we will review it.` appears.
4. **Admin**: Sign in as an admin, open `/admin/reports`, and **Dismiss** or **Hide** the test report. Confirm the toast and updated status.
5. **Notification**: As faculty/admin, publish an **Official** post. On a student phone, verify the bell badge increments, open `/notifications`, verify the post is marked **New**, and confirm the badge resets to 0.
6. **Install to Home Screen (PWA)**:
   - **Android (Chrome)**: Tap browser menu (`⋮`) -> **Install app** / **Add to Home screen**.
   - **iOS (Safari)**: Tap **Share** (`□↑`) -> **Add to Home Screen**.
   - Launch from the home screen icon and confirm it opens in standalone mode without browser chrome.

---

## 7. How to Roll Back to the Previous Deployment

If a bad deployment reaches production:

1. Open your project in the **Vercel Dashboard** -> **Deployments**.
2. Find the last known-good **Production** deployment in the list.
3. Click the **`...`** menu on that deployment -> **Promote to Production** (or **Instant Rollback**).
4. Confirm the rollback. Vercel switches live traffic back to the previous build immediately without waiting for a rebuild.

---

## 8. Assign First Faculty Members and Club Admins in Production

1. **Bootstrap the very first Admin (one-time in Supabase SQL Editor)**:
   - Have your first admin sign in once on the live site so their `profiles` row is created.
   - In **Supabase Dashboard** -> **SQL Editor**, run:
     ```sql
     UPDATE public.profiles
     SET role = 'admin'
     WHERE lower(email) = lower('admin@zenithschool.ai');
     ```
2. **Assign Faculty members via the Admin Dashboard**:
   - Sign in as the admin and open `/admin/users`.
   - Search for a user by name or email, change their role dropdown to **faculty**, and confirm in the dialog.
3. **Create Clubs & assign Club Admins via the Admin Dashboard**:
   - Open `/admin/clubs`.
   - Create each club (name, editable slug, description, emoji).
   - Click **Manage admins** on a club, search for the student, and click **Add**. Their role automatically promotes from `student` to `club_admin` (faculty/admin roles remain unchanged).
