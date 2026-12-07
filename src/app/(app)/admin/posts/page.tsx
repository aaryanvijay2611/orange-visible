// Server-guarded /admin/posts page loading the latest 50 posts of any status.
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import type { PostWithRelations } from "@/types/database";
import { AdminPostsClient } from "./posts-client";

export const instant = false;

export default async function AdminPostsPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const { data } = await supabase
    .from("posts")
    .select(
      `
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
    `
    )
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <AdminPostsClient
      initialPosts={(data ?? []) as unknown as PostWithRelations[]}
    />
  );
}
