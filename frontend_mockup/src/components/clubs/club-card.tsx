// Reusable 1:1 square club card with GPU-composited image reveal and hover/tap feedback.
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
}

export function ClubCard({
  name,
  emoji,
  tagline,
  imageUrl,
  textColor,
  href,
}: ClubCardProps) {
  const preset = getClubTextColorPreset(textColor);
  const hasImage = Boolean(imageUrl);
  // Light text presets (white/cream/pastel) need a dark background; if no image
  // is set, fall back to readable dark ink on the warm peach card surface.
  const resolvedTextColor =
    hasImage || preset.scrim === "light" ? preset.hex : "#344238";

  const scrimClass =
    preset.scrim === "light"
      ? "bg-gradient-to-t from-white/90 via-white/55 to-white/15"
      : "bg-gradient-to-t from-black/75 via-black/30 to-black/10";

  const content = (
    <div
      className={[
        "group relative aspect-square w-full overflow-hidden rounded-2xl border border-line transition-colors duration-150",
        hasImage ? "bg-ink/10" : "bg-peach/45 hover:border-deep-orange/50 hover:bg-peach/65",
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
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-xl shadow-xs"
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
            <span className="inline-block pt-1 text-xs font-semibold opacity-90 transition-transform duration-150 group-hover:translate-x-0.5">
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
        whileHover={{ y: -2 }}
        whileTap={MOTION_TAP}
        transition={{ duration: MOTION_DURATION.instant, ease: MOTION_EASE.standard }}
      >
        <Link href={href} className="block rounded-2xl focus-visible:outline-none">
          {content}
        </Link>
      </m.div>
    );
  }

  return content;
}
