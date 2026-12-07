// Interactive onboarding form for full name, short bio, interest tags, and rules acceptance.
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { m } from "motion/react";
import { INTEREST_OPTIONS } from "@/lib/constants";
import { MOTION_TAP } from "@/lib/motion/tokens";
import { completeOnboarding, type OnboardingState } from "./actions";

interface OnboardingFormProps {
  initialFullName: string;
  initialBio: string;
  initialInterests: string[];
}

const INITIAL_STATE: OnboardingState = { error: null };

export function OnboardingForm({
  initialFullName,
  initialBio,
  initialInterests,
}: OnboardingFormProps) {
  const [state, formAction, isPending] = useActionState(
    completeOnboarding,
    INITIAL_STATE
  );
  const [bio, setBio] = useState(initialBio);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    initialInterests
  );

  function toggleInterest(tag: string) {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="fullName" className="block text-xs font-bold text-[var(--muted)]">
          Full name <span className="text-[var(--orange)]">*</span>
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          minLength={2}
          maxLength={60}
          defaultValue={initialFullName}
          disabled={isPending}
          placeholder="Your real full name"
          className="min-h-[44px] w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)] focus:outline-none disabled:opacity-60"
        />
        <p className="text-xs text-[var(--muted-2)]">
          Real names are required because official college information depends on trust.
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="bio" className="block text-xs font-bold text-[var(--muted)]">
            Short bio <span className="font-normal text-[var(--muted-2)]">(optional)</span>
          </label>
          <span className="text-xs text-[var(--muted-2)]">{bio.length}/160</span>
        </div>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={160}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          disabled={isPending}
          placeholder="Year, department, or what you like building..."
          className="w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)] focus:outline-none disabled:opacity-60"
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold text-[var(--muted)]">
          Interests <span className="font-normal text-[var(--muted-2)]">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((tag) => {
            const active = selectedInterests.includes(tag);
            return (
              <m.button
                key={tag}
                type="button"
                whileTap={isPending ? undefined : MOTION_TAP}
                onClick={() => toggleInterest(tag)}
                disabled={isPending}
                aria-pressed={active}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-bold transition-colors duration-150 ${
                  active
                    ? "orange-create-btn border-transparent"
                    : "border-[var(--line-strong)] bg-[var(--panel-soft)] text-[var(--muted)] hover:bg-[var(--panel-strong)] hover:text-[var(--text)]"
                }`}
              >
                {tag}
              </m.button>
            );
          })}
        </div>
        {selectedInterests.map((tag) => (
          <input key={tag} type="hidden" name="interests" value={tag} />
        ))}
      </fieldset>

      <div className="rounded-[12px] border border-[var(--line)] bg-[var(--panel-soft)] p-3.5">
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="acceptedRules"
            required
            disabled={isPending}
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--orange)]"
          />
          <span className="text-sm text-[var(--text)]">
            I have read and agree to the{" "}
            <Link
              href="/rules"
              className="font-bold text-[var(--color-accent-text)] underline underline-offset-2"
            >
              ORANGE community rules
            </Link>
            .
          </span>
        </label>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-[12px] border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="orange-create-btn min-h-[44px] w-full rounded-[14px] px-4 py-2.5 text-sm font-extrabold transition-all duration-150 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Saving profile..." : "Complete setup"}
      </button>
    </form>
  );
}
