-- 0007_link_safety.sql
-- Enforces adult domain blocklist and URL shortener ban at the database layer
-- on public.posts and public.research_papers so direct Supabase API inserts/updates
-- cannot bypass server-action validation. Kept in sync with src/lib/posts/link-safety.ts.

create or replace function public.assert_safe_url(raw_url text, require_valid boolean default true)
returns void
language plpgsql
immutable
set search_path = public
as $$
declare
  host_match text[];
  host text;
  blocked_shorteners text[] := array[
    'bit.ly', 'bitly.com', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd',
    'buff.ly', 'cutt.ly', 'rb.gy', 'shorturl.at', 'tiny.cc', 'rebrand.ly',
    's.id', 'v.gd', 'adf.ly', 'bit.do', 't.ly', 'short.io', 'u.to', 'clck.ru',
    '2u.pw', 'bc.vc', 'tiny.pl', 'tr.im', 'shorte.st', 'mcaf.ee', 'su.pr',
    'lnkd.in', 'trib.al', 'x.co', 'soo.gd', 'qr.ae', 'snip.ly', 'bl.ink',
    'dub.sh'
  ];
  blocked_adult text[] := array[
    'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'redtube.com',
    'youporn.com', 'tube8.com', 'spankbang.com', 'chaturbate.com',
    'onlyfans.com', 'fansly.com', 'brazzers.com', 'bangbros.com',
    'naughtyamerica.com', 'realitykings.com', 'youjizz.com', 'eporner.com',
    'hqporner.com', 'beeg.com', 'txxx.com', 'motherless.com', 'rule34.xxx',
    'nhentai.net', 'hanime.tv', 'e-hentai.org', 'stripchat.com',
    'bongacams.com', 'cam4.com', 'myfreecams.com', 'livejasmin.com',
    'camsoda.com', 'fetlife.com', 'literotica.com', 'adultfriendfinder.com',
    'ashleymadison.com'
  ];
  d text;
begin
  if raw_url is null or btrim(raw_url) = '' then
    return;
  end if;

  host_match := regexp_match(lower(btrim(raw_url)), '^https?://([^/\s:?#]+)');
  if host_match is null then
    if require_valid then
      raise exception 'Link must be a valid http:// or https:// address.';
    end if;
    return;
  end if;

  host := rtrim(regexp_replace(host_match[1], '^.*@', ''), '.');
  if host = '' then
    if require_valid then
      raise exception 'Link must be a valid http:// or https:// address.';
    end if;
    return;
  end if;

  if host = any(blocked_shorteners) then
    raise exception 'URL shorteners are not allowed. Please paste the full destination link.';
  end if;
  foreach d in array blocked_shorteners loop
    if host like ('%.' || d) then
      raise exception 'URL shorteners are not allowed. Please paste the full destination link.';
    end if;
  end loop;

  if host ~ '\.(xxx|porn|sex|adult)$' then
    raise exception 'This link domain is not allowed on ORANGE.';
  end if;

  if host = any(blocked_adult) then
    raise exception 'This link domain is not allowed on ORANGE.';
  end if;
  foreach d in array blocked_adult loop
    if host like ('%.' || d) then
      raise exception 'This link domain is not allowed on ORANGE.';
    end if;
  end loop;
end;
$$;

create or replace function public.enforce_safe_post_links()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  inline_url text[];
  combined_text text;
begin
  perform public.assert_safe_url(new.link_url);

  combined_text := coalesce(new.title, '') || ' ' || coalesce(new.body, '');
  for inline_url in
    select regexp_matches(combined_text, 'https?://[^\s<>"''`]+', 'gi')
  loop
    perform public.assert_safe_url(regexp_replace(inline_url[1], '[.,!?;:)\]]+$', ''), false);
  end loop;

  return new;
end;
$$;

create trigger posts_enforce_safe_links
  before insert or update of title, body, link_url on public.posts
  for each row
  execute function public.enforce_safe_post_links();

create or replace function public.enforce_safe_research_links()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  inline_url text[];
  combined_text text;
begin
  perform public.assert_safe_url(new.link_url);

  combined_text := coalesce(new.title, '') || ' ' || coalesce(new.summary, '');
  for inline_url in
    select regexp_matches(combined_text, 'https?://[^\s<>"''`]+', 'gi')
  loop
    perform public.assert_safe_url(regexp_replace(inline_url[1], '[.,!?;:)\]]+$', ''), false);
  end loop;

  return new;
end;
$$;

create trigger research_papers_enforce_safe_links
  before insert or update of title, summary, link_url on public.research_papers
  for each row
  execute function public.enforce_safe_research_links();
