// Server action for saving onboarding profile fields and rules acceptance.
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { INTEREST_OPTIONS } from "@/lib/constants";

export interface OnboardingState {
  error: string | null;
}

const ALLOWED_INTERESTS = new Set<string>(INTEREST_OPTIONS);

export async function completeOnboarding(
  _prevState: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const acceptedRules = formData.get("acceptedRules") === "on";
  const rawInterests = formData.getAll("interests").map((v) => String(v));
  const interests = Array.from(
    new Set(rawInterests.filter((item) => ALLOWED_INTERESTS.has(item)))
  );

  if (fullName.length < 2 || fullName.length > 60) {
    return { error: "Full name must be between 2 and 60 characters." };
  }

  if (bio.length > 160) {
    return { error: "Short bio must be 160 characters or fewer." };
  }

  if (!acceptedRules) {
    return { error: "You must accept the community rules to continue." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      bio,
      interests,
      rules_accepted_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return { error: "Could not save your profile. Please try again." };
  }

  redirect("/");
}
