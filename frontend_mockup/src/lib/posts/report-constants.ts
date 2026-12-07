// Shared report reason constants and types for post reporting.
export const REPORT_REASONS = [
  "Inappropriate",
  "Misinformation",
  "Spam",
  "Harassment",
  "Other",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];
