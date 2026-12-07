// Server actions for persisting per-user Light/Dark mode and preset preferences to Supabase.
"use server";

import { revalidatePath } from "next/cache";
import { requireOnboardedProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import {
  isValidThemeForMode,
  isValidThemeMode,
} from "@/lib/themes/registry";
import type { ThemeMode, ThemePreferences } from "@/lib/themes/types";

export interface SaveThemePreferencesResult {
  error: string | null;
  migrationMissing?: boolean;
  preferences?: ThemePreferences;
}

function isMissingThemeColumnsError(error: {
  code?: string;
  message?: string;
}): boolean {
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("theme_mode") ||
    msg.includes("dark_theme_id") ||
    msg.includes("light_theme_id") ||
    msg.includes("schema cache")
  );
}

/**
 * Validates and persists the signed-in user's full theme preferences
 * (active mode + independent dark and light theme preset IDs).
 */
export async function saveThemePreferences(
  input: ThemePreferences
): Promise<SaveThemePreferencesResult> {
  const profile = await requireOnboardedProfile();

  if (!isValidThemeMode(input.mode)) {
    return { error: "Invalid appearance mode." };
  }
  if (!isValidThemeForMode(input.darkThemeId, "dark")) {
    return { error: "Selected Dark mode theme preset is not valid." };
  }
  if (!isValidThemeForMode(input.lightThemeId, "light")) {
    return { error: "Selected Light mode theme preset is not valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      theme_mode: input.mode,
      dark_theme_id: input.darkThemeId,
      light_theme_id: input.lightThemeId,
    })
    .eq("id", profile.id);

  if (error) {
    if (isMissingThemeColumnsError(error)) {
      return {
        error:
          "Cross-device theme sync requires running migration 0010_theme_preferences.sql in Supabase. Saved locally for now.",
        migrationMissing: true,
      };
    }
    return { error: "Could not save theme preferences right now." };
  }

  revalidatePath("/profile");
  return {
    error: null,
    preferences: {
      mode: input.mode,
      darkThemeId: input.darkThemeId,
      lightThemeId: input.lightThemeId,
    },
  };
}

/**
 * Persists only the active Light/Dark mode toggle so switching modes preserves
 * the user's independent preset selection for each mode.
 */
export async function saveThemeModePreference(
  mode: ThemeMode
): Promise<{ error: string | null; migrationMissing?: boolean }> {
  const profile = await requireOnboardedProfile();

  if (!isValidThemeMode(mode)) {
    return { error: "Invalid appearance mode." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ theme_mode: mode })
    .eq("id", profile.id);

  if (error) {
    if (isMissingThemeColumnsError(error)) {
      return {
        error:
          "Theme database columns are not configured yet (0010_theme_preferences.sql).",
        migrationMissing: true,
      };
    }
    return { error: "Could not save theme mode right now." };
  }

  return { error: null };
}
