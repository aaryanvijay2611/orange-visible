// Shared application constants and college email domain validation helpers.

export const INTEREST_OPTIONS = [
  "Coder",
  "Artist",
  "Musician",
  "Photographer",
  "Writer",
  "Researcher",
  "Gamer",
  "Other",
] as const;

export type InterestOption = (typeof INTEREST_OPTIONS)[number];

/**
 * Returns the single configured allowed college email domain from env.
 * Throws if missing so domain restriction is never silently bypassed.
 */
export function getAllowedEmailDomain(): string {
  const domain = process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN?.trim().toLowerCase();
  if (!domain) {
    throw new Error("NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN is not configured.");
  }
  return domain.replace(/^@/, "");
}

/**
 * Checks that an email belongs to the configured college domain (exact domain match).
 */
export function isAllowedCollegeEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf("@");
  if (atIndex <= 0) {
    return false;
  }
  const domainPart = normalized.slice(atIndex + 1);
  return domainPart === getAllowedEmailDomain();
}
