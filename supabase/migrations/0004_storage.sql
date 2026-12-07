-- 0004_storage.sql
-- Creates the post-images storage bucket (public read, 2 MB limit,
-- png/jpeg/webp only) and folder-scoped RLS policies on storage.objects.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-images',
  'post-images',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access for post images.
create policy "post_images_select_public"
  on storage.objects
  for select
  using (bucket_id = 'post-images');

-- Authenticated users can upload only into their own <auth.uid()>/... folder.
create policy "post_images_insert_own_folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can update only files inside their own <auth.uid()>/... folder.
create policy "post_images_update_own_folder"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete files in their own folder; admins can delete any post image.
create policy "post_images_delete_own_or_admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'post-images'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.current_user_role() = 'admin'
    )
  );
