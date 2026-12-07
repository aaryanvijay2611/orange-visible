// Email + password login form restricted to the configured college email domain.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  getAllowedEmailDomain,
  isAllowedCollegeEmail,
} from "@/lib/constants";

function mapAuthError(message: string, status?: number): string {
  const lower = message.toLowerCase();
  if (
    status === 429 ||
    lower.includes("rate limit") ||
    lower.includes("too many")
  ) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (lower.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Your email is not confirmed yet. Check your inbox or Supabase user settings.";
  }
  return "Something went wrong while signing you in. Please try again.";
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allowedDomain = getAllowedEmailDomain();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const normalized = email.trim().toLowerCase();
    if (!isAllowedCollegeEmail(normalized)) {
      setError(`Please use your @${allowedDomain} college email address.`);
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });

      if (signInError) {
        setError(mapAuthError(signInError.message, signInError.status));
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Unable to reach the sign-in service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="college-email"
          className="block text-xs font-bold text-[var(--muted)]"
        >
          College email
        </label>
        <input
          id="college-email"
          type="email"
          required
          autoComplete="email"
          placeholder={`you@${allowedDomain}`}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isSubmitting}
          className="min-h-[44px] w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)] focus:outline-none disabled:opacity-60"
        />
        <p className="text-xs text-[var(--muted-2)]">
          Only @{allowedDomain} addresses can sign in.
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-xs font-bold text-[var(--muted)]"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isSubmitting}
          className="min-h-[44px] w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)] focus:outline-none disabled:opacity-60"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-[12px] border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="orange-create-btn min-h-[44px] w-full rounded-[14px] px-4 py-2.5 text-sm font-extrabold transition-all duration-150 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
