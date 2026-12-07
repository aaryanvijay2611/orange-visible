-- 0002_functions_and_triggers.sql
-- Security-definer role/club helpers and database triggers for domain-gated
-- signup, role/admin protection, post rate limiting, and post retraction.

-- Returns the current authenticated user's role from public.profiles.
-- SECURITY DEFINER + fixed search_path prevents RLS infinite recursion.
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

-- Returns true if the current authenticated user administers target_club_id.
create or replace function public.is_club_admin(target_club_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.club_admins
    where club_id = target_club_id
      and user_id = auth.uid()
  );
$$;

-- Automatically creates a profile on auth.users signup and rejects any email
-- that does not end with the configured college domain.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  -- Single source of truth for the allowed college email domain in SQL.
  -- To change the domain later, update this constant in a new migration.
  allowed_domain constant text := 'zenithschool.ai';
begin
  if new.email is null or lower(new.email) not like ('%@' || allowed_domain) then
    raise exception 'Only @% email addresses can sign up for ORANGE.', allowed_domain;
  end if;

  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Prevents non-admins from changing roles, blocks admins from changing their
-- own role, and blocks non-admins from modifying immutable profile columns.
-- Allows changes when auth.uid() IS NULL (Supabase SQL Editor).
create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.role is distinct from old.role then
    if public.current_user_role() <> 'admin' or new.id = auth.uid() then
      raise exception 'Only another admin can change a user role.';
    end if;
  end if;

  if public.current_user_role() <> 'admin' then
    if new.id is distinct from old.id
      or new.email is distinct from old.email
      or new.created_at is distinct from old.created_at then
      raise exception 'You cannot modify immutable profile fields.';
    end if;
  end if;

  return new;
end;
$$;

create trigger profiles_prevent_self_role_change
  before update on public.profiles
  for each row
  execute function public.prevent_self_role_change();

-- Prevents demoting or deleting the last remaining admin account.
create or replace function public.prevent_last_admin_removal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  remaining_admins integer;
begin
  if old.role = 'admin' and (
    tg_op = 'DELETE'
    or (tg_op = 'UPDATE' and new.role is distinct from 'admin')
  ) then
    select count(*) into remaining_admins
    from public.profiles
    where role = 'admin'
      and id <> old.id;

    if remaining_admins = 0 then
      raise exception 'Cannot demote or delete the last admin.';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_last_admin_removal
  before update or delete on public.profiles
  for each row
  execute function public.prevent_last_admin_removal();

-- Limits students and club_admins to at most 10 posts per hour.
-- Faculty and admins are exempt.
create or replace function public.enforce_post_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  author_role text;
  recent_count integer;
begin
  select role into author_role
  from public.profiles
  where id = new.author_id;

  if author_role in ('faculty', 'admin') then
    return new;
  end if;

  select count(*) into recent_count
  from public.posts
  where author_id = new.author_id
    and created_at >= now() - interval '1 hour';

  if recent_count >= 10 then
    raise exception 'You have reached the limit of 10 posts per hour. Please wait before posting again.';
  end if;

  return new;
end;
$$;

create trigger posts_enforce_rate_limit
  before insert on public.posts
  for each row
  execute function public.enforce_post_rate_limit();

-- Blanks body and image_url whenever a post transitions to retracted status.
create or replace function public.handle_post_retraction()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status = 'retracted' and old.status is distinct from 'retracted' then
    new.body := '';
    new.image_url := null;
  end if;

  return new;
end;
$$;

create trigger posts_handle_retraction
  before update on public.posts
  for each row
  execute function public.handle_post_retraction();
