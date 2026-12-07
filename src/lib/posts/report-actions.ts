// Server action for submitting a post report with validation and duplicate handling.
"use server";

import { requireOnboardedProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { REPORT_REASONS } from "./report-constants";

const ALLOWED_REASONS = new Set<string>(REPORT_REASONS);

export async function submitReport(input: {
  postId: string;
  reason: string;
  note?: string;
}): Promise<{ error: string | null }> {
  const profile = await requireOnboardedProfile();

  if (!input.postId) {
    return { error: "Invalid post." };
  }

  if (!ALLOWED_REASONS.has(input.reason)) {
    return { error: "Please select a valid report reason." };
  }

  const trimmedNote = (input.note ?? "").trim();
  if (trimmedNote.length > 350) {
    return { error: "Note must be 350 characters or fewer." };
  }

  const combinedReason = trimmedNote
    ? `${input.reason}: ${trimmedNote}`
    : input.reason;

  const supabase = await createClient();

  const { error } = await supabase.from("reports").insert({
    post_id: input.postId,
    reporter_id: profile.id,
    reason: combinedReason,
  });

  if (error) {
    const lower = error.message.toLowerCase();
    if (error.code === "23505" || lower.includes("duplicate")) {
      return { error: "You already reported this post" };
    }
    return { error: "Could not submit your report right now. Please try again." };
  }

  return { error: null };
}
