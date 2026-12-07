// Browser-side Supabase queries for client-rendered pages (protected by RLS).
import { createClient } from "@/lib/supabase/client";
import { CATEGORY_LABELS, formatRelativeTime } from "@/lib/posts/format";
import { isVideoShareLink } from "@/lib/posts/validation";
import type {
  ClubListItem,
  ClubWithAdmins,
  PostCategory,
  PostWithRelations,
  Profile,
  ResearchPaper,
} from "@/types/database";
import {
  isValidThemeMode,
  normalizeThemePreferences,
} from "@/lib/themes/registry";
import type { ThemePreferences } from "@/lib/themes/types";

export const CLIENT_PAGE_SIZE = 20;

const POST_SELECT = `
  id,
  author_id,
  club_id,
  visibility,
  as_club,
  category,
  title,
  body,
  image_url,
  link_url,
  is_official,
  is_pinned,
  status,
  like_count,
  viewer_has_liked,
  created_at,
  author:profiles!posts_author_id_fkey (
    id,
    full_name,
    role,
    avatar_url
  ),
  club:clubs!posts_club_id_fkey (
    id,
    name,
    slug,
    emoji
  )
`;

export async function fetchCurrentProfileClient(): Promise<Profile | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, role, bio, interests, avatar_url, last_seen_official_at, rules_accepted_at, created_at"
    )
    .eq("id", user.id)
    .single();

  if (error || !data) return null;
  return data as Profile;
}

/**
 * Loads the signed-in user's persisted theme preferences from public.profiles.
 * Returns null gracefully if migration 0010_theme_preferences.sql has not run yet.
 */
export async function fetchCurrentThemePreferencesClient(
  userId: string
): Promise<ThemePreferences | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("theme_mode, dark_theme_id, light_theme_id")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return normalizeThemePreferences({
    mode: isValidThemeMode(data.theme_mode) ? data.theme_mode : undefined,
    darkThemeId:
      typeof data.dark_theme_id === "string" ? data.dark_theme_id : undefined,
    lightThemeId:
      typeof data.light_theme_id === "string" ? data.light_theme_id : undefined,
  });
}

export async function fetchUnreadOfficialCountClient(
  lastSeenOfficialAt: string
): Promise<number> {
  const supabase = createClient();
  const { count, error } = await supabase
    .from("posts")
    .select("id", { count: "exact", head: true })
    .eq("is_official", true)
    .eq("status", "live")
    .gt("created_at", lastSeenOfficialAt);

  if (error || count === null) return 0;
  return count;
}

export async function fetchOfficialStripClient(): Promise<PostWithRelations[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("is_official", true)
    .eq("status", "live")
    .in("visibility", ["home", "both"])
    .order("created_at", { ascending: false })
    .limit(3);

  if (error || !data) return [];
  return data as unknown as PostWithRelations[];
}

export async function fetchHomeFeedClient({
  category,
  offset = 0,
  limit = CLIENT_PAGE_SIZE,
}: {
  category?: PostCategory;
  offset?: number;
  limit?: number;
}): Promise<{ posts: PostWithRelations[]; hasMore: boolean; error: string | null }> {
  const supabase = createClient();
  let query = supabase
    .from("posts")
    .select(POST_SELECT)
    .in("visibility", ["home", "both"])
    .in("status", ["live", "retracted"])
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit);

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error) {
    return { posts: [], hasMore: false, error: "Could not load the home feed right now." };
  }
  const rows = (data ?? []) as unknown as PostWithRelations[];
  const hasMore = rows.length > limit;
  return {
    posts: hasMore ? rows.slice(0, limit) : rows,
    hasMore,
    error: null,
  };
}

export async function fetchUserPostsClient(
  userId: string
): Promise<{ posts: PostWithRelations[]; error: string | null }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("author_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return { posts: [], error: "Could not load your posts right now." };
  }
  return { posts: (data ?? []) as unknown as PostWithRelations[], error: null };
}

export async function fetchAllClubsClient(): Promise<ClubListItem[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clubs")
    .select("id, name, slug, description, tagline, image_url, text_color, emoji, created_at")
    .order("name", { ascending: true });

  if (error || !data) return [];
  return data as ClubListItem[];
}

export async function fetchAdministeredClubIdsClient(
  userId: string
): Promise<string[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("club_admins")
    .select("club_id")
    .eq("user_id", userId);

  if (error || !data) return [];
  return data.map((row) => String(row.club_id));
}

export async function fetchClubBySlugClient(
  slug: string
): Promise<ClubWithAdmins | null> {
  const supabase = createClient();
  const { data: club, error } = await supabase
    .from("clubs")
    .select("id, name, slug, description, tagline, image_url, text_color, emoji, created_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !club) return null;

  const { data: adminRows } = await supabase
    .from("club_admins")
    .select("user:profiles!club_admins_user_id_fkey(id, full_name, avatar_url)")
    .eq("club_id", club.id);

  const admins = (adminRows ?? [])
    .map((row) => {
      const u = row.user as unknown as {
        id: string;
        full_name: string;
        avatar_url: string | null;
      } | null;
      return u
        ? {
            id: u.id,
            full_name: u.full_name || "Club Admin",
            avatar_url: u.avatar_url ?? null,
          }
        : null;
    })
    .filter(
      (u): u is { id: string; full_name: string; avatar_url: string | null } =>
        u !== null
    );

  return { ...(club as ClubListItem), admins };
}

export async function fetchClubFeedClient({
  clubId,
  offset = 0,
  limit = CLIENT_PAGE_SIZE,
}: {
  clubId: string;
  offset?: number;
  limit?: number;
}): Promise<{ posts: PostWithRelations[]; hasMore: boolean; error: string | null }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("club_id", clubId)
    .in("visibility", ["club", "both"])
    .in("status", ["live", "retracted"])
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit);

  if (error) {
    return { posts: [], hasMore: false, error: "Could not load this club's posts right now." };
  }
  const rows = (data ?? []) as unknown as PostWithRelations[];
  const hasMore = rows.length > limit;
  return {
    posts: hasMore ? rows.slice(0, limit) : rows,
    hasMore,
    error: null,
  };
}

export async function fetchOfficialNotificationsClient(
  lastSeenOfficialAt: string
): Promise<{
  newPosts: PostWithRelations[];
  previousPosts: PostWithRelations[];
  error: string | null;
}> {
  const supabase = createClient();
  const [newResult, previousResult] = await Promise.all([
    supabase
      .from("posts")
      .select(POST_SELECT)
      .eq("is_official", true)
      .eq("status", "live")
      .gt("created_at", lastSeenOfficialAt)
      .order("created_at", { ascending: false }),
    supabase
      .from("posts")
      .select(POST_SELECT)
      .eq("is_official", true)
      .eq("status", "live")
      .lte("created_at", lastSeenOfficialAt)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  if (newResult.error || previousResult.error) {
    return {
      newPosts: [],
      previousPosts: [],
      error: "Could not load official notifications right now.",
    };
  }

  return {
    newPosts: (newResult.data ?? []) as unknown as PostWithRelations[],
    previousPosts: (previousResult.data ?? []) as unknown as PostWithRelations[],
    error: null,
  };
}

export interface DiscoverHighlightItem {
  id: string;
  kind: "post" | "club" | "research";
  label: string;
  title: string;
  description: string;
  meta: string;
  authorName?: string;
  authorAvatarUrl?: string | null;
  imageUrl?: string | null;
  emoji?: string;
  isVideo?: boolean;
  href?: string;
  external?: boolean;
  likeCount?: number;
}

/** Fetches up to 3 real highlights for the Discover column (media/video posts first, then clubs & research papers). */
export async function fetchDiscoverHighlightsClient(): Promise<
  DiscoverHighlightItem[]
> {
  const supabase = createClient();
  const { data: mediaPosts } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .in("visibility", ["home", "both"])
    .eq("status", "live")
    .or("image_url.not.is.null,link_url.not.is.null")
    .order("created_at", { ascending: false })
    .limit(3);

  const items: DiscoverHighlightItem[] = [];
  const posts = (mediaPosts ?? []) as unknown as PostWithRelations[];

  for (const post of posts) {
    const isVideo = Boolean(post.link_url && isVideoShareLink(post.link_url));
    const catLabel = CATEGORY_LABELS[post.category];
    const kindLabel = isVideo
      ? `${catLabel} · Video`
      : post.image_url
        ? `${catLabel} · Photo`
        : `${catLabel} · Link`;
    const isClubPost = Boolean(!post.is_official && post.as_club && post.club);
    const authorName = isClubPost
      ? post.club?.name || "Campus Club"
      : post.author?.full_name || "Campus Member";

    items.push({
      id: `post-${post.id}`,
      kind: "post",
      label: kindLabel,
      title: post.title,
      description:
        post.body || "Shared with the ORANGE campus community.",
      meta: `By ${authorName} · ${formatRelativeTime(post.created_at)}`,
      authorName,
      authorAvatarUrl: isClubPost ? null : post.author?.avatar_url ?? null,
      imageUrl: post.image_url,
      isVideo,
      href: post.link_url || (post.club?.slug ? `/clubs/${post.club.slug}` : undefined),
      external: Boolean(post.link_url),
      likeCount: post.like_count ?? 0,
    });
  }

  if (items.length < 3) {
    const remaining = 3 - items.length;
    const [clubsRes, papersRes] = await Promise.all([
      supabase
        .from("clubs")
        .select("id, name, slug, description, tagline, image_url, emoji, created_at")
        .order("created_at", { ascending: false })
        .limit(remaining),
      supabase
        .from("research_papers")
        .select("id, title, authors, year, category, summary, link_url, created_by, created_at")
        .order("created_at", { ascending: false })
        .limit(remaining),
    ]);

    const clubs = (clubsRes.data ?? []) as ClubListItem[];
    for (const club of clubs) {
      if (items.length >= 3) break;
      items.push({
        id: `club-${club.id}`,
        kind: "club",
        label: "Campus · Club",
        title: club.name,
        description:
          club.tagline || club.description || "Explore club updates and student projects.",
        meta: "Campus club",
        imageUrl: club.image_url,
        emoji: club.emoji,
        href: `/clubs/${club.slug}`,
      });
    }

    const papers = (papersRes.data ?? []) as ResearchPaper[];
    for (const paper of papers) {
      if (items.length >= 3) break;
      items.push({
        id: `paper-${paper.id}`,
        kind: "research",
        label: `Research · ${paper.category}`,
        title: paper.title,
        description: paper.summary,
        meta: `${paper.authors} · ${paper.year}`,
        href: "/research",
      });
    }
  }

  return items.slice(0, 3);
}
