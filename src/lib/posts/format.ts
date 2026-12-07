// Date/time formatting and category label helpers for ORANGE posts.
import type { PostCategory } from "@/types/database";

export const CATEGORY_LABELS: Record<PostCategory, string> = {
  official: "Official",
  research: "Research",
  project: "Projects",
  creative: "Creative",
  campus: "Campus",
  // Legacy 'fun' posts render under Campus since Fun was merged into Campus.
  fun: "Campus",
};

export const FEED_FILTER_CHIPS: ReadonlyArray<{
  key: "all" | PostCategory;
  label: string;
}> = [
  { key: "all", label: "For you" },
  { key: "official", label: "Official" },
  { key: "research", label: "Research" },
  { key: "project", label: "Projects" },
  { key: "creative", label: "Creative" },
  { key: "campus", label: "Campus" },
];

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diffSeconds < 60) return "just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatFullDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));
}
