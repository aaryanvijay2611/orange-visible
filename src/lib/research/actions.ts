// Shared server actions for adding and removing AI research hub papers (faculty & admin).
"use server";

import { revalidatePath } from "next/cache";
import { requireOnboardedProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import {
  findBlockedUrlInText,
  validateSafeHttpUrl,
} from "@/lib/posts/validation";

export async function addResearchPaper(input: {
  title: string;
  authors: string;
  year: number;
  category: string;
  summary: string;
  linkUrl: string;
}): Promise<{ error: string | null }> {
  const profile = await requireOnboardedProfile();
  if (profile.role !== "faculty" && profile.role !== "admin") {
    return { error: "Only faculty and admins can add research papers." };
  }

  const title = input.title.trim();
  const authors = input.authors.trim();
  const category = input.category.trim();
  const summary = input.summary.trim();
  const linkCheck = validateSafeHttpUrl(input.linkUrl);
  const year = Number(input.year);

  if (!title || title.length > 200) {
    return { error: "Title must be between 1 and 200 characters." };
  }
  if (!authors || authors.length > 200) {
    return { error: "Authors must be between 1 and 200 characters." };
  }
  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    return { error: "Year must be between 1900 and 2100." };
  }
  if (!category) {
    return { error: "Please select a category." };
  }
  if (!summary || summary.length > 1000) {
    return { error: "Summary must be between 1 and 1000 characters." };
  }
  const inlineLinkCheck = findBlockedUrlInText(`${title}\n${summary}`);
  if (!inlineLinkCheck.ok) {
    return { error: inlineLinkCheck.error };
  }
  if (!linkCheck.ok) {
    return {
      error:
        linkCheck.reason === "invalid"
          ? "Paper link must be a valid http:// or https:// URL."
          : linkCheck.error,
    };
  }
  const linkUrl = linkCheck.url;

  const supabase = await createClient();
  const { error } = await supabase.from("research_papers").insert({
    title,
    authors,
    year,
    category,
    summary,
    link_url: linkUrl,
    created_by: profile.id,
  });

  if (error) {
    return { error: "Could not add research paper. Please try again." };
  }

  revalidatePath("/admin/research");
  revalidatePath("/research");
  return { error: null };
}

export async function removeResearchPaper(
  paperId: string
): Promise<{ error: string | null }> {
  const profile = await requireOnboardedProfile();
  if (profile.role !== "faculty" && profile.role !== "admin") {
    return { error: "Only faculty and admins can remove research papers." };
  }

  if (!paperId) {
    return { error: "Invalid research paper." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("research_papers")
    .delete()
    .eq("id", paperId);

  if (error) {
    return { error: "Could not remove research paper. Please try again." };
  }

  revalidatePath("/admin/research");
  revalidatePath("/research");
  return { error: null };
}
