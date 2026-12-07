// Server actions for saving, replacing, and removing the signed-in user's profile picture.
"use server";

import { revalidatePath } from "next/cache";
import { requireOnboardedProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

const SAFE_AVATAR_FILENAME_REGEX = /^[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$/;

function extractAvatarStoragePath(
  rawUrl: string,
  userId: string,
  supabaseUrl: string
): string | null {
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const expectedPrefix = `${baseUrl}/storage/v1/object/public/avatars/${userId}/`;
  if (!rawUrl.startsWith(expectedPrefix)) {
    return null;
  }

  const remainder = rawUrl.slice(expectedPrefix.length);
  const [filename, query] = remainder.split("?");
  if (!filename || !SAFE_AVATAR_FILENAME_REGEX.test(filename)) {
    return null;
  }
  if (query !== undefined && !/^v=[0-9]+$/.test(query)) {
    return null;
  }

  return `${userId}/${filename}`;
}

function revalidateAvatarRoutes() {
  revalidatePath("/");
  revalidatePath("/profile");
  revalidatePath("/clubs");
  revalidatePath("/notifications");
  revalidatePath("/admin/users");
  revalidatePath("/admin/posts");
  revalidatePath("/admin/clubs");
  revalidatePath("/admin/reports");
}

export async function updateProfileAvatar(
  avatarUrl: string
): Promise<{ error: string | null; avatarUrl?: string }> {
  const profile = await requireOnboardedProfile();
  const { url: supabaseUrl } = getSupabaseEnv();
  const cleanUrl = avatarUrl.trim();

  const storagePath = extractAvatarStoragePath(
    cleanUrl,
    profile.id,
    supabaseUrl
  );
  if (!storagePath) {
    return { error: "Invalid profile picture upload path." };
  }

  const filename = storagePath.slice(profile.id.length + 1);
  const supabase = await createClient();

  // Verify the file exists inside the authenticated user's folder before linking it.
  const { data: listed, error: listError } = await supabase.storage
    .from("avatars")
    .list(profile.id, { limit: 20, search: filename });

  if (listError) {
    const lower = listError.message.toLowerCase();
    if (lower.includes("bucket") && lower.includes("not found")) {
      return {
        error:
          "Profile picture storage is not configured yet. Please run migration 0009_avatars.sql in Supabase.",
      };
    }
    return {
      error: "Could not verify your uploaded profile picture. Please try again.",
    };
  }

  if (!listed?.some((item) => item.name === filename)) {
    return {
      error: "Uploaded profile picture was not found in storage. Please try again.",
    };
  }

  const { data: currentRow } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", profile.id)
    .maybeSingle();

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: cleanUrl })
    .eq("id", profile.id);

  if (updateError) {
    await supabase.storage.from("avatars").remove([storagePath]);
    const lower = updateError.message.toLowerCase();
    if (lower.includes("profiles_avatar_url_check")) {
      return { error: "Invalid profile picture URL." };
    }
    return { error: "Could not save your profile picture. Please try again." };
  }

  // Best-effort cleanup of the previous avatar file once DB update succeeds.
  const previousUrl = currentRow?.avatar_url ?? null;
  if (previousUrl && previousUrl !== cleanUrl) {
    const previousPath = extractAvatarStoragePath(
      previousUrl,
      profile.id,
      supabaseUrl
    );
    if (previousPath) {
      await supabase.storage.from("avatars").remove([previousPath]);
    }
  }

  revalidateAvatarRoutes();
  return { error: null, avatarUrl: cleanUrl };
}

export async function removeProfileAvatar(): Promise<{ error: string | null }> {
  const profile = await requireOnboardedProfile();
  const { url: supabaseUrl } = getSupabaseEnv();
  const supabase = await createClient();

  const { data: currentRow } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", profile.id)
    .maybeSingle();

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: null })
    .eq("id", profile.id);

  if (updateError) {
    return { error: "Could not remove your profile picture right now." };
  }

  const previousUrl = currentRow?.avatar_url ?? null;
  if (previousUrl) {
    const previousPath = extractAvatarStoragePath(
      previousUrl,
      profile.id,
      supabaseUrl
    );
    if (previousPath) {
      await supabase.storage.from("avatars").remove([previousPath]);
    }
  }

  revalidateAvatarRoutes();
  return { error: null };
}
