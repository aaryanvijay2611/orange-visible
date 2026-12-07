-- 0010_theme_preferences.sql
-- Adds per-user Theme & Appearance preferences to public.profiles so each user's
-- active mode and independent Light/Dark presets persist across sessions and devices.

alter table public.profiles
  add column if not exists theme_mode text not null default 'dark'
    check (theme_mode in ('dark', 'light')),
  add column if not exists dark_theme_id text not null default 'emerald-glass'
    check (char_length(dark_theme_id) between 1 and 64 and dark_theme_id ~ '^[a-z0-9-]+$'),
  add column if not exists light_theme_id text not null default 'warm-cream'
    check (char_length(light_theme_id) between 1 and 64 and light_theme_id ~ '^[a-z0-9-]+$');

notify pgrst, 'reload schema';
