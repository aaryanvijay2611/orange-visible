-- 0008_post_likes.sql
-- Adds a race-safe, idempotent post Like/Unlike system:
-- - public.post_likes join table with composite PK (post_id, user_id)
-- - public.posts.like_count maintained atomically via triggers
-- - strict RLS policies and like_count tamper protection
-- - viewer_has_liked(posts) computed field for single-query feed loading
-- - atomic idempotent like_post(uuid) and unlike_post(uuid) RPC functions

-- 1. Denormalized counter on public.posts for O(1) feed reads
alter table public.posts
  add column if not exists like_count integer not null default 0
  check (like_count >= 0);

-- 2. Join table enforcing at most one like per (post_id, user_id)
create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Index supporting user-scoped lookups
create index if not exists post_likes_user_post_idx
  on public.post_likes (user_id, post_id);

-- Force server-side created_at on insert (reuses helper from 0005_security_hardening.sql)
drop trigger if exists post_likes_force_created_at on public.post_likes;
create trigger post_likes_force_created_at
  before insert on public.post_likes
  for each row
  execute function public.force_server_created_at();

-- 3. Atomically maintain posts.like_count when post_likes rows are inserted or deleted.
-- SECURITY DEFINER is required because non-admins have no UPDATE policy on public.posts.
create or replace function public.sync_post_like_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('orange.allow_like_count_update', 'true', true);

  if tg_op = 'INSERT' then
    update public.posts
    set like_count = like_count + 1
    where id = new.post_id;
    perform set_config('orange.allow_like_count_update', 'false', true);
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts
    set like_count = greatest(0, like_count - 1)
    where id = old.post_id;
    perform set_config('orange.allow_like_count_update', 'false', true);
    return old;
  end if;

  perform set_config('orange.allow_like_count_update', 'false', true);
  return null;
end;
$$;

drop trigger if exists post_likes_sync_count on public.post_likes;
create trigger post_likes_sync_count
  after insert or delete on public.post_likes
  for each row
  execute function public.sync_post_like_count();

-- 4. Prevent direct client or admin tampering with posts.like_count
create or replace function public.protect_post_like_count()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.like_count := 0;
    return new;
  elsif tg_op = 'UPDATE' then
    if new.like_count is distinct from old.like_count
      and (
        pg_trigger_depth() <= 1
        or current_setting('orange.allow_like_count_update', true) is distinct from 'true'
      )
    then
      raise exception 'like_count is managed automatically and cannot be modified directly.';
    end if;
    return new;
  end if;
  return new;
end;
$$;

drop trigger if exists posts_protect_like_count on public.posts;
create trigger posts_protect_like_count
  before insert or update on public.posts
  for each row
  execute function public.protect_post_like_count();

-- 5. Row-Level Security on public.post_likes
alter table public.post_likes enable row level security;

drop policy if exists "post_likes_select_visible" on public.post_likes;
create policy "post_likes_select_visible"
  on public.post_likes
  for select
  to authenticated
  using (
    auth.uid() is not null
    and exists (
      select 1
      from public.posts p
      where p.id = post_id
        and (
          p.status in ('live', 'retracted')
          or p.author_id = auth.uid()
          or public.current_user_role() = 'admin'
        )
    )
  );

drop policy if exists "post_likes_insert_authenticated" on public.post_likes;
create policy "post_likes_insert_authenticated"
  on public.post_likes
  for insert
  to authenticated
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
    and exists (
      select 1
      from public.posts p
      where p.id = post_id
        and p.status = 'live'
    )
  );

drop policy if exists "post_likes_delete_own" on public.post_likes;
create policy "post_likes_delete_own"
  on public.post_likes
  for delete
  to authenticated
  using (
    auth.uid() is not null
    and user_id = auth.uid()
  );

-- 6. Computed field on public.posts indicating whether the current viewer liked the post.
-- Exposed in PostgREST when explicitly selected alongside posts columns.
create or replace function public.viewer_has_liked(target_post public.posts)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.post_likes pl
    where pl.post_id = target_post.id
      and pl.user_id = auth.uid()
  );
$$;

revoke all on function public.viewer_has_liked(public.posts) from public;
grant execute on function public.viewer_has_liked(public.posts) to authenticated;

-- 7. Explicit, idempotent, race-safe Like and Unlike RPCs (never a naive toggle).
-- Uses auth.uid() directly and SECURITY INVOKER so RLS always applies.
create or replace function public.like_post(target_post_id uuid)
returns table (
  post_id uuid,
  like_count integer,
  liked boolean
)
language plpgsql
security invoker
set search_path = public
as $$
#variable_conflict use_column
declare
  v_user_id uuid := auth.uid();
  v_status text;
  v_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  select p.status
  into v_status
  from public.posts p
  where p.id = target_post_id;

  if v_status is null then
    raise exception 'Post not found.' using errcode = 'P0002';
  end if;

  if v_status <> 'live' then
    raise exception 'Only live posts can be liked.' using errcode = '42501';
  end if;

  insert into public.post_likes (post_id, user_id)
  values (target_post_id, v_user_id)
  on conflict (post_id, user_id) do nothing;

  select p.like_count
  into v_count
  from public.posts p
  where p.id = target_post_id;

  return query select target_post_id, v_count, true;
end;
$$;

revoke all on function public.like_post(uuid) from public;
grant execute on function public.like_post(uuid) to authenticated;

create or replace function public.unlike_post(target_post_id uuid)
returns table (
  post_id uuid,
  like_count integer,
  liked boolean
)
language plpgsql
security invoker
set search_path = public
as $$
#variable_conflict use_column
declare
  v_user_id uuid := auth.uid();
  v_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  delete from public.post_likes as pl
  where pl.post_id = target_post_id
    and pl.user_id = v_user_id;

  select p.like_count
  into v_count
  from public.posts p
  where p.id = target_post_id;

  if v_count is null then
    raise exception 'Post not found.' using errcode = 'P0002';
  end if;

  return query select target_post_id, v_count, false;
end;
$$;

revoke all on function public.unlike_post(uuid) from public;
grant execute on function public.unlike_post(uuid) to authenticated;

-- Prompt PostgREST to reload its schema cache immediately
notify pgrst, 'reload schema';
