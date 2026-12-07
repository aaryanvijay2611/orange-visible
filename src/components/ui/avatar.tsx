// Shared Avatar component displaying profile picture when available, with warm gradient initials fallback.
"use client";

import { useState } from "react";
import Image from "next/image";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "rounded";
export type AvatarTone = "default" | "orange";

export interface AvatarProps {
  name: string;
  src?: string | null;
  alt?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  tone?: AvatarTone;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-10 w-10 text-xs",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl sm:h-24 sm:w-24 sm:text-2xl",
};

const SIZE_PX: Record<AvatarSize, string> = {
  xs: "24px",
  sm: "40px",
  md: "48px",
  lg: "64px",
  xl: "96px",
};

const SHAPE_CLASSES: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-[13px]",
};

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  name,
  src,
  alt,
  size = "md",
  shape = "circle",
  tone = "default",
  className = "",
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const normalizedSrc = src?.trim() || null;
  const showImage = Boolean(normalizedSrc && failedSrc !== normalizedSrc);

  if (showImage && normalizedSrc) {
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/35 bg-[var(--panel-strong)] select-none ${SIZE_CLASSES[size]} ${SHAPE_CLASSES[shape]} ${className}`}
      >
        <Image
          src={normalizedSrc}
          alt={alt ?? `${name || "User"}'s profile picture`}
          fill
          sizes={SIZE_PX[size]}
          unoptimized={
            normalizedSrc.startsWith("blob:") ||
            normalizedSrc.startsWith("data:")
          }
          onError={() => setFailedSrc(normalizedSrc)}
          className="object-cover"
        />
      </span>
    );
  }

  const background =
    tone === "orange" ? "var(--avatar-grad-orange)" : "var(--avatar-grad-default)";
  const color =
    tone === "orange" ? "var(--avatar-fg-orange)" : "var(--avatar-fg-default)";

  return (
    <span
      aria-label={name}
      style={{ background, color }}
      className={`inline-flex shrink-0 items-center justify-center border border-[var(--line-strong)] font-extrabold select-none ${SIZE_CLASSES[size]} ${SHAPE_CLASSES[shape]} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
