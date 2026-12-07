// Server actions for creating and deleting posts with full server-side validation.
"use server";

import { revalidatePath } from "next/cache";
import { requireOnboardedProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import {
  findBlockedUrlInText,
  validateSafeHttpUrl,
} from "@/lib/posts/validation";
import type { PostCategory, PostVisibility } from "@/types/database";

export interface CreatePostInput {
  visibility: PostVisibility;
  clubId: string | null;
  asClub: boolean;
  category: PostCategory;
  isPinned: boolean;
  title: string;
  body: string;
  linkUrl: string;
  imageUrl: string | null;
}

const VALID_VISIBILITIES = new Set<PostVisibility>(["home", "club", "both"]);
const VALID_CATEGORIES = new Set<PostCategory>([
  "official",
  "research",
  "project",
  "creative",
  "campus",
]);

function mapPostInsertError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("10 posts per hour")) {
    return "You have reached the limit of 10 posts per hour. Please wait before posting again.";
  }
  if (lower.includes("url shorteners are not allowed")) {
    return "URL shorteners are not allowed. Please paste the full destination link.";
  }
  if (lower.includes("link domain is not allowed")) {
    return "This link domain is not allowed on ORANGE.";
  }
  if (lower.includes("row-level security")) {
    return "You do not have permission to publish with these options.";
  }
  return "Could not publish your post right now. Please check your inputs and try again.";
}

export async function createPost(
  input: CreatePostInput
): Promise<{ error: string | null; redirectTo?: string }> {
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  if (!VALID_VISIBILITIES.has(input.visibility)) {
    return { error: "Please choose a valid destination." };
  }

  if (!VALID_CATEGORIES.has(input.category)) {
    return { error: "Please choose a valid category." };
  }

  const canOfficial = profile.role === "faculty" || profile.role === "admin";
  if (input.category === "official" && !canOfficial) {
    return { error: "Only faculty and admins can publish Official posts." };
  }
  if (input.isPinned && !canOfficial) {
    return { error: "Only faculty and admins can pin posts." };
  }

  const title = input.title.trim();
  if (title.length < 1 || title.length > 90) {
    return { error: "Title must be between 1 and 90 characters." };
  }

  const body = input.body.trim();
  if (body.length > 700) {
    return { error: "Body must be 700 characters or fewer." };
  }

  const inlineLinkCheck = findBlockedUrlInText(`${title}\n${body}`);
  if (!inlineLinkCheck.ok) {
    return { error: inlineLinkCheck.error };
  }

  const rawLink = input.linkUrl.trim();
  let linkUrl: string | null = null;
  if (rawLink) {
    const linkCheck = validateSafeHttpUrl(rawLink);
    if (!linkCheck.ok) {
      return { error: linkCheck.error };
    }
    linkUrl = linkCheck.url;
  }

  let imageUrl: string | null = null;
  if (input.imageUrl) {
    const { url: supabaseUrl } = getSupabaseEnv();
    const expectedPrefix = `${supabaseUrl}/storage/v1/object/public/post-images/${profile.id}/`;
    if (!input.imageUrl.startsWith(expectedPrefix)) {
      return { error: "Invalid image upload path." };
    }
    imageUrl = input.imageUrl;
  }

  let targetClubSlug: string | null = null;
  let clubId: string | null = null;
  let asClub = false;

  if (input.visibility === "home") {
    if (input.clubId) {
      return { error: "Home-only posts cannot target a club." };
    }
  } else {
    if (!input.clubId) {
      return { error: "Please select a club for this destination." };
    }
    const { data: club } = await supabase
      .from("clubs")
      .select("id, slug")
      .eq("id", input.clubId)
      .single();

    if (!club) {
      return { error: "Selected club was not found." };
    }
    clubId = club.id;
    targetClubSlug = club.slug;

    if (input.asClub) {
      const { data: adminRow } = await supabase
        .from("club_admins")
        .select("club_id")
        .eq("club_id", clubId)
        .eq("user_id", profile.id)
        .maybeSingle();

      if (!adminRow) {
        return { error: "You can only post as a club you administer." };
      }
      asClub = true;
    }
  }

  const isOfficial = canOfficial && input.category === "official";
  const isPinned = canOfficial && Boolean(input.isPinned);

  const { error: insertError } = await supabase.from("posts").insert({
    author_id: profile.id,
    club_id: clubId,
    visibility: input.visibility,
    as_club: asClub,
    category: input.category,
    title,
    body,
    image_url: imageUrl,
    link_url: linkUrl,
    is_official: isOfficial,
    is_pinned: isPinned,
    status: "live",
  });

  if (insertError) {
    return { error: mapPostInsertError(insertError.message) };
  }

  revalidatePath("/");
  revalidatePath("/profile");
  if (targetClubSlug) {
    revalidatePath(`/clubs/${targetClubSlug}`);
  }

  const redirectTo =
    input.visibility === "club" && targetClubSlug
      ? `/clubs/${targetClubSlug}`
      : "/";

  return { error: null, redirectTo };
}

export async function deletePost(
  postId: string
): Promise<{ error: string | null }> {
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  if (!postId) {
    return { error: "Invalid post." };
  }

  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("author_id", profile.id);

  if (error) {
    return { error: "Could not delete this post. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/profile");
  return { error: null };
}
