// Reusable 1:1 square club card styled with rounded glass borders and GPU-composited image reveal.
"use client";

import Link from "next/link";
import { m } from "motion/react";
import { getClubTextColorPreset } from "@/lib/clubs/constants";
import { MOTION_DURATION, MOTION_EASE, MOTION_TAP } from "@/lib/motion/tokens";
import { SmoothImage } from "@/components/motion/primitives";

export interface ClubCardProps {
  name: string;
  emoji: string;
  tagline?: string;
  imageUrl?: string | null;
  textColor?: string | null;
  href?: string;
  flush?: boolean;
}

export function ClubCard({
  name,
  emoji,
  tagline,
  imageUrl,
  textColor,
  href,
  flush = false,
}: ClubCardProps) {
  const preset = getClubTextColorPreset(textColor);
  const hasImage = Boolean(imageUrl);
  // When no image is set, keep dark ink on warm light-preset surfaces or crisp light text on glass panels.
  const resolvedTextColor = hasImage
    ? preset.hex
    : preset.scrim === "light"
      ? preset.hex
      : "var(--text)";

  const scrimClass =
    preset.scrim === "light"
      ? "bg-gradient-to-t from-white/90 via-white/55 to-white/15"
      : "bg-gradient-to-t from-black/80 via-black/35 to-black/10";

  const content = (
    <div
      className={[
        "group relative aspect-square w-full overflow-hidden border border-[var(--line)] transition-colors duration-150",
        flush ? "club-card-flush" : "rounded-[20px]",
        hasImage
          ? "bg-[var(--panel-strong)]"
          : "orange-card hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)]",
      ].join(" ")}
    >
      {imageUrl && (
        <>
          <SmoothImage
            src={imageUrl}
            alt={name}
            fill
            unoptimized={imageUrl.startsWith("blob:")}
            sizes="(max-width: 640px) 50vw, 33vw"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <div aria-hidden="true" className={`absolute inset-0 ${scrimClass}`} />
        </>
      )}

      <div
        className="relative z-10 flex h-full flex-col justify-between p-4"
        style={{ color: resolvedTextColor }}
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-white/25 bg-white/90 text-xl shadow-xs"
        >
          {emoji || "🍊"}
        </span>

        <div className="space-y-1">
          <h2 className="line-clamp-2 text-base font-bold leading-snug">
            {name || "Club name"}
          </h2>
          {tagline && (
            <p className="line-clamp-2 text-xs leading-relaxed opacity-90">
              {tagline}
            </p>
          )}
          {href && (
            <span className="inline-block pt-1 text-xs font-bold opacity-90 transition-transform duration-150 group-hover:translate-x-0.5">
              View club →
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <m.div
        whileHover={flush ? undefined : { y: -2 }}
        whileTap={MOTION_TAP}
        transition={{ duration: MOTION_DURATION.instant, ease: MOTION_EASE.standard }}
      >
        <Link
          href={href}
          className={`block focus-visible:outline-none ${flush ? "rounded-none" : "rounded-[20px]"}`}
        >
          {content}
        </Link>
      </m.div>
    );
  }

  return content;
}
