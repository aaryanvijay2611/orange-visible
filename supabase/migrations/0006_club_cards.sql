-- 0006_club_cards.sql
-- Adds optional tagline, background image_url, and text_color to public.clubs,
-- and creates the club-images storage bucket (public read, 3 MB limit,
-- png/jpeg/webp only) with admin-only write policies.

alter table public.clubs
  add column if not exists tagline text not null default ''
    check (char_length(tagline) <= 120),
  add column if not exists image_url text,
  add column if not exists text_color text not null default '#FFFFFF'
    check (char_length(text_color) <= 16);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'club-images',
  'club-images',
  true,
  3145728,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access for club card background images.
create policy "club_images_select_public"
  on storage.objects
  for select
  using (bucket_id = 'club-images');

-- Only admins can upload club card images.
create policy "club_images_insert_admin"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'club-images'
    and public.current_user_role() = 'admin'
  );

-- Only admins can update club card images.
create policy "club_images_update_admin"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'club-images'
    and public.current_user_role() = 'admin'
  )
  with check (
    bucket_id = 'club-images'
    and public.current_user_role() = 'admin'
  );

-- Only admins can delete club card images.
create policy "club_images_delete_admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'club-images'
    and public.current_user_role() = 'admin'
  );
