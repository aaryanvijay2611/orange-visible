// Shared validation helpers for post links, YouTube/Drive detection, and post fields.

export {
  findBlockedUrlInText,
  validateSafeHttpUrl,
  type LinkSafetyResult,
} from "./link-safety";

export function validateHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isVideoShareLink(raw: string): boolean {
  const valid = validateHttpUrl(raw);
  if (!valid) return false;
  try {
    const host = new URL(valid).hostname.toLowerCase();
    return (
      host === "youtu.be" ||
      host.endsWith("youtube.com") ||
      host === "drive.google.com"
    );
  } catch {
    return false;
  }
}
