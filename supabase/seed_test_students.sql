-- supabase/seed_test_students.sql
-- DEVELOPMENT ONLY — Creates/polishes 5 basic onboarded student test accounts
-- (student1@zenithschool.ai through student5@zenithschool.ai) with password
-- 'orange1234' and full profile details using ORANGE's INTEREST_OPTIONS.
-- Do NOT run this file in production.
-- Run in the Supabase SQL Editor. Re-running is safe.

do $$
declare
  test_password constant text := 'orange1234';
  v_user_id uuid;
  v_account record;
begin
  for v_account in
    select *
    from (
      values
        (
          'student1@zenithschool.ai',
          'Aarav Sharma',
          'Second-year CS student building campus utilities, experimenting with Next.js and local AI tools, and always down for late-night hackathons.',
          array['Coder', 'Researcher', 'Gamer']::text[]
        ),
        (
          'student2@zenithschool.ai',
          'Meera Nair',
          'Visual designer and street photographer documenting campus life, club posters, and golden-hour walks around the quad.',
          array['Photographer', 'Artist', 'Writer']::text[]
        ),
        (
          'student3@zenithschool.ai',
          'Rohan Verma',
          'Hardware tinkerer and indie game dev. Currently prototyping a rover for the robotics showcase and playing way too much co-op.',
          array['Coder', 'Gamer', 'Other']::text[]
        ),
        (
          'student4@zenithschool.ai',
          'Ananya Iyer',
          'AI research enthusiast reading interpretability papers, writing campus tech digests, and sketching in the library between lectures.',
          array['Researcher', 'Writer', 'Artist']::text[]
        ),
        (
          'student5@zenithschool.ai',
          'Kabir Patel',
          'Acoustic guitarist, campus radio host, and weekend builder. Always looking for folks to jam with or team up on creative projects.',
          array['Musician', 'Coder', 'Photographer']::text[]
        )
    ) as t(email, full_name, bio, interests)
  loop
    select id
    into v_user_id
    from auth.users
    where lower(email) = lower(v_account.email)
    limit 1;

    if v_user_id is null then
      v_user_id := gen_random_uuid();

      insert into auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
      )
      values (
        '00000000-0000-0000-0000-000000000000',
        v_user_id,
        'authenticated',
        'authenticated',
        lower(v_account.email),
        extensions.crypt(test_password, extensions.gen_salt('bf')),
        now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', v_account.full_name),
        now(),
        now(),
        '',
        '',
        '',
        ''
      );

      insert into auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
      )
      values (
        gen_random_uuid(),
        v_user_id,
        jsonb_build_object(
          'sub', v_user_id::text,
          'email', lower(v_account.email),
          'email_verified', true,
          'phone_verified', false
        ),
        'email',
        v_user_id::text,
        now(),
        now(),
        now()
      );
    end if;

    -- Ensure the profile has polished details and completed onboarding.
    update public.profiles
    set
      full_name = v_account.full_name,
      bio = v_account.bio,
      interests = v_account.interests,
      rules_accepted_at = coalesce(rules_accepted_at, now())
    where id = v_user_id;
  end loop;
end;
$$;
