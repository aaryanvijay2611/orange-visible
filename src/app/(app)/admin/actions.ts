// Server actions for Admin Part A: user role management, club CRUD, and club admin assignment.
"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/auth/admin";
import {
  DEFAULT_CLUB_TEXT_COLOR,
  isValidClubTextColor,
} from "@/lib/clubs/constants";
import { validateHttpUrl } from "@/lib/posts/validation";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/types/database";

const VALID_ROLES = new Set<Role>(["student", "club_admin", "faculty", "admin"]);
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function changeUserRole(
  targetUserId: string,
  newRole: Role
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error || !auth.profile) {
    return { error: auth.error ?? "Unauthorized." };
  }

  if (!VALID_ROLES.has(newRole)) {
    return { error: "Invalid role selected." };
  }

  if (targetUserId === auth.profile.id) {
    return { error: "You cannot change your own role." };
  }

  const supabase = await createClient();

  const { data: target, error: targetErr } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", targetUserId)
    .maybeSingle();

  if (targetErr || !target) {
    return { error: "User not found." };
  }

  if (target.role === "admin" && newRole !== "admin") {
    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");

    if ((count ?? 0) <= 1) {
      return { error: "Cannot demote the last remaining admin." };
    }
  }

  const { error: updateErr } = await supabase
    .from("profiles")
    .update({ role: newRole })
    .eq("id", targetUserId);

  if (updateErr) {
    const lower = updateErr.message.toLowerCase();
    if (lower.includes("last admin")) {
      return { error: "Cannot demote the last remaining admin." };
    }
    if (lower.includes("own") || lower.includes("another admin")) {
      return { error: "You cannot change your own role." };
    }
    return { error: "Could not update user role. Please try again." };
  }

  revalidatePath("/admin/users");
  return { error: null };
}

export interface ClubMutationInput {
  name: string;
  slug: string;
  description: string;
  tagline?: string;
  image_url?: string | null;
  text_color?: string;
  emoji: string;
}

function validateClubInput(input: ClubMutationInput):
  | {
      error: null;
      data: {
        name: string;
        slug: string;
        description: string;
        tagline: string;
        image_url: string | null;
        text_color: string;
        emoji: string;
      };
    }
  | { error: string; data: null } {
  const name = input.name.trim();
  const slug = input.slug.trim().toLowerCase();
  const description = input.description.trim();
  const tagline = (input.tagline ?? "").trim();
  const emoji = input.emoji.trim() || "🍊";
  const textColor = (input.text_color ?? DEFAULT_CLUB_TEXT_COLOR).trim();
  const rawImageUrl = input.image_url?.trim() || null;

  if (name.length < 2 || name.length > 80) {
    return { error: "Club name must be between 2 and 80 characters.", data: null };
  }
  if (!SLUG_REGEX.test(slug) || slug.length > 60) {
    return {
      error: "Slug must use lowercase letters, numbers, and hyphens only.",
      data: null,
    };
  }
  if (description.length > 300) {
    return { error: "Description must be 300 characters or fewer.", data: null };
  }
  if (tagline.length > 120) {
    return { error: "Tagline must be 120 characters or fewer.", data: null };
  }
  if (emoji.length > 16) {
    return { error: "Emoji must be 16 characters or fewer.", data: null };
  }
  if (!isValidClubTextColor(textColor)) {
    return { error: "Invalid text color preset selected.", data: null };
  }
  if (rawImageUrl && !validateHttpUrl(rawImageUrl)) {
    return { error: "Invalid club image URL.", data: null };
  }

  return {
    error: null,
    data: {
      name,
      slug,
      description,
      tagline,
      image_url: rawImageUrl,
      text_color: textColor,
      emoji,
    },
  };
}

export async function createClub(
  input: ClubMutationInput
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error) return { error: auth.error };

  const validated = validateClubInput(input);
  if (validated.error || !validated.data) {
    return { error: validated.error };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("clubs").insert(validated.data);

  if (error) {
    if (error.code === "23505") {
      return { error: "A club with this slug already exists." };
    }
    return { error: "Could not create club. Please try again." };
  }

  revalidatePath("/clubs");
  revalidatePath("/admin/clubs");
  return { error: null };
}

export async function updateClub(
  input: ClubMutationInput & { id: string }
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error) return { error: auth.error };

  if (!input.id) return { error: "Invalid club." };
  const validated = validateClubInput(input);
  if (validated.error || !validated.data) {
    return { error: validated.error };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("clubs")
    .update(validated.data)
    .eq("id", input.id);

  if (error) {
    if (error.code === "23505") {
      return { error: "A club with this slug already exists." };
    }
    return { error: "Could not update club. Please try again." };
  }

  revalidatePath("/clubs");
  revalidatePath(`/clubs/${validated.data.slug}`);
  revalidatePath("/admin/clubs");
  return { error: null };
}

export async function addClubAdmin(
  clubId: string,
  userId: string
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error) return { error: auth.error };

  if (!clubId || !userId) {
    return { error: "Invalid club or user." };
  }

  const supabase = await createClient();

  const { error: insertErr } = await supabase
    .from("club_admins")
    .insert({ club_id: clubId, user_id: userId });

  if (insertErr) {
    if (insertErr.code === "23505") {
      return { error: "This user is already an admin of this club." };
    }
    return { error: "Could not add club admin." };
  }

  // Promote student -> club_admin; never alter faculty or admin roles.
  const { data: targetProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (targetProfile?.role === "student") {
    await supabase
      .from("profiles")
      .update({ role: "club_admin" })
      .eq("id", userId);
  }

  revalidatePath("/admin/clubs");
  revalidatePath("/admin/users");
  revalidatePath("/clubs");
  return { error: null };
}

export async function removeClubAdmin(
  clubId: string,
  userId: string
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error) return { error: auth.error };

  if (!clubId || !userId) {
    return { error: "Invalid club or user." };
  }

  const supabase = await createClient();

  const { error: deleteErr } = await supabase
    .from("club_admins")
    .delete()
    .eq("club_id", clubId)
    .eq("user_id", userId);

  if (deleteErr) {
    return { error: "Could not remove club admin." };
  }

  // Demote club_admin -> student only if they administer no other clubs; never alter faculty/admin.
  const { data: targetProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (targetProfile?.role === "club_admin") {
    const { count } = await supabase
      .from("club_admins")
      .select("club_id", { count: "exact", head: true })
      .eq("user_id", userId);

    if ((count ?? 0) === 0) {
      await supabase
        .from("profiles")
        .update({ role: "student" })
        .eq("id", userId);
    }
  }

  revalidatePath("/admin/clubs");
  revalidatePath("/admin/users");
  revalidatePath("/clubs");
  return { error: null };
}

export async function resolveReportsForPost(
  postId: string,
  decision: "dismiss" | "hide" | "remove"
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error) return { error: auth.error };

  if (!postId) return { error: "Invalid post." };

  const supabase = await createClient();

  if (decision === "hide" || decision === "remove") {
    const nextStatus = decision === "hide" ? "hidden" : "removed";
    const { error: postErr } = await supabase
      .from("posts")
      .update({ status: nextStatus })
      .eq("id", postId);

    if (postErr) {
      return { error: `Could not mark post as ${nextStatus}.` };
    }
  }

  const { error: reportErr } = await supabase
    .from("reports")
    .update({ status: "resolved" })
    .eq("post_id", postId)
    .eq("status", "open");

  if (reportErr) {
    return { error: "Could not resolve reports for this post." };
  }

  revalidatePath("/admin/reports");
  revalidatePath("/admin/posts");
  revalidatePath("/");
  return { error: null };
}

export async function moderatePost(
  postId: string,
  action: "hide" | "remove" | "restore" | "retract"
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error) return { error: auth.error };

  if (!postId) return { error: "Invalid post." };

  const supabase = await createClient();

  if (action === "retract") {
    const { data: post } = await supabase
      .from("posts")
      .select("is_official")
      .eq("id", postId)
      .maybeSingle();

    if (!post?.is_official) {
      return { error: "Only official posts can be retracted." };
    }
  }

  const statusMap = {
    hide: "hidden",
    remove: "removed",
    restore: "live",
    retract: "retracted",
  } as const;

  const { error } = await supabase
    .from("posts")
    .update({ status: statusMap[action] })
    .eq("id", postId);

  if (error) {
    return { error: "Could not update post status. Please try again." };
  }

  revalidatePath("/admin/posts");
  revalidatePath("/admin/reports");
  revalidatePath("/");
  revalidatePath("/notifications");
  return { error: null };
}

export async function togglePostPin(
  postId: string,
  nextPinned: boolean
): Promise<{ error: string | null }> {
  const auth = await requireAdminAction();
  if (auth.error) return { error: auth.error };

  if (!postId) return { error: "Invalid post." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("posts")
    .update({ is_pinned: nextPinned })
    .eq("id", postId);

  if (error) {
    return { error: "Could not update pin state. Please try again." };
  }

  revalidatePath("/admin/posts");
  revalidatePath("/");
  revalidatePath("/clubs");
  revalidatePath("/notifications");
  return { error: null };
}
