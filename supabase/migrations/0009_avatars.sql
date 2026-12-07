-- 0009_avatars.sql
-- Configures persistent profile picture storage and database validation:
-- - Creates the 'avatars' storage bucket (public read, 2 MB limit, png/jpeg/webp only)
-- - Enforces strict auth.uid()-scoped INSERT, UPDATE, and DELETE policies on storage.objects
-- - Normalizes blank avatar_url values and constrains public.profiles.avatar_url to
--   either NULL or a valid public URL inside the user's own avatars/<id>/ folder

-- 1. Create or update the avatars bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Storage RLS policies on storage.objects for the avatars bucket
drop policy if exists "avatars_select_public" on storage.objects;
create policy "avatars_select_public"
  on storage.objects
  for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own_folder" on storage.objects;
create policy "avatars_insert_own_folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
    and array_length(storage.foldername(name), 1) = 1
    and name ~ ('^' || auth.uid()::text || '/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$')
  );

drop policy if exists "avatars_update_own_folder" on storage.objects;
create policy "avatars_update_own_folder"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
    and array_length(storage.foldername(name), 1) = 1
  )
  with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
    and array_length(storage.foldername(name), 1) = 1
    and name ~ ('^' || auth.uid()::text || '/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$')
  );

drop policy if exists "avatars_delete_own_folder" on storage.objects;
create policy "avatars_delete_own_folder"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
    and array_length(storage.foldername(name), 1) = 1
  );

-- 3. Normalize blank strings and constrain profiles.avatar_url to the owner's avatars folder
update public.profiles
set avatar_url = null
where avatar_url is not null and btrim(avatar_url) = '';

alter table public.profiles
  drop constraint if exists profiles_avatar_url_check;

alter table public.profiles
  add constraint profiles_avatar_url_check check (
    avatar_url is null
    or (
      char_length(avatar_url) <= 500
      and avatar_url ~ ('^https?://[^/\s]+/storage/v1/object/public/avatars/' || id::text || '/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)(\?v=[0-9]+)?$')
    )
  );

notify pgrst, 'reload schema';
