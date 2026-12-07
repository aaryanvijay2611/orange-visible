// Server actions for idempotent, race-safe post Like and Unlike operations.
"use server";

import { getCurrentProfile, isOnboardingComplete } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface LikeMutationResult {
  error: string | null;
  likeCount?: number;
  liked?: boolean;
}

interface LikeRpcRow {
  post_id: string;
  like_count: number;
  liked: boolean;
}

function mapLikeError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("authentication required")) {
    return "Please sign in to like posts.";
  }
  if (lower.includes("only live posts")) {
    return "This post is no longer open for likes.";
  }
  if (lower.includes("post not found")) {
    return "This post could not be found.";
  }
  return "Could not update your like right now. Please try again.";
}

async function mutatePostLike(
  postId: string,
  intent: "like" | "unlike"
): Promise<LikeMutationResult> {
  if (!UUID_REGEX.test(postId)) {
    return { error: "Invalid post." };
  }

  const profile = await getCurrentProfile();
  if (!profile) {
    return { error: "Please sign in to like posts." };
  }
  if (!isOnboardingComplete(profile)) {
    return { error: "Please complete onboarding first." };
  }

  const supabase = await createClient();
  const rpcName = intent === "like" ? "like_post" : "unlike_post";
  const { data, error } = await supabase.rpc(rpcName, {
    target_post_id: postId,
  });

  if (error) {
    return { error: mapLikeError(error.message) };
  }

  const row = (Array.isArray(data) ? data[0] : data) as LikeRpcRow | undefined;
  if (!row || typeof row.like_count !== "number") {
    return { error: "Could not confirm like status. Please refresh." };
  }

  return {
    error: null,
    likeCount: row.like_count,
    liked: Boolean(row.liked),
  };
}

/**
 * Ensures the signed-in user's like exists on the given live post (idempotent).
 */
export async function likePost(postId: string): Promise<LikeMutationResult> {
  return mutatePostLike(postId, "like");
}

/**
 * Ensures the signed-in user's like is removed from the given post (idempotent).
 */
export async function unlikePost(postId: string): Promise<LikeMutationResult> {
  return mutatePostLike(postId, "unlike");
}
