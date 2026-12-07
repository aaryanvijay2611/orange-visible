-- Development-only seed script inserting 3 Official posts so the Home "What's New" strip and /notifications are populated.
-- Run this in the Supabase SQL Editor (do NOT place in supabase/migrations/).

do $$
declare
  v_author_id uuid;
begin
  -- Prefer an admin or faculty profile; fall back to the earliest profile if none is promoted yet.
  select id into v_author_id
  from public.profiles
  where role in ('admin', 'faculty')
  order by created_at asc
  limit 1;

  if v_author_id is null then
    select id into v_author_id
    from public.profiles
    order by created_at asc
    limit 1;
  end if;

  if v_author_id is null then
    raise exception 'No profiles found in public.profiles. Sign in or run seed_test_students.sql first.';
  end if;

  insert into public.posts (
    author_id,
    club_id,
    visibility,
    as_club,
    category,
    title,
    body,f
    link_url,
    is_official,
    is_pinned,
    status
  )
  values
    (
      v_author_id,
      null,
      'home',
      false,
      'official',
      'Winter Showcase Registrations Open',
      'Share your latest AI, robotics, or creative project at the upcoming campus showcase. Team sign-ups close this Friday at 6:00 PM.',
      null,
      true,
      true,
      'live'
    ),
    (
      v_author_id,
      null,
      'home',
      false,
      'official',
      'Updated Weekend Library & Lab Timings',
      'The main reading room and Makerspace lab will remain open 9:00 AM to 6:00 PM this Saturday and Sunday for project teams.',
      null,
      true,
      false,
      'live'
    ),
    (
      v_author_id,
      null,
      'home',
      false,
      'official',
      'AI Reading Group: Friday 4:30 PM',
      'Join faculty and student researchers in Seminar Hall B for a walkthrough of recent small-model reasoning papers.',
      null,
      true,
      false,
      'live'
    );
end $$;
