// Reusable GPU-composited motion primitives for pages, feed items, and smooth image reveals.
"use client";

import { useState, type ReactNode } from "react";
import Image, { type ImageProps } from "next/image";
import { m } from "motion/react";
import {
  getFeedItemTransition,
  MOTION_DURATION,
  MOTION_EASE,
  PAGE_VARIANTS,
} from "@/lib/motion/tokens";

export interface MotionPageProps {
  children: ReactNode;
  className?: string;
}

/** Lightweight opacity + Y-transform entrance for route transitions and page sections. */
export function MotionPage({ children, className }: MotionPageProps) {
  return (
    <m.div
      variants={PAGE_VARIANTS}
      initial="initial"
      animate="animate"
      className={className}
    >
      {children}
    </m.div>
  );
}

export interface MotionFeedItemProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

/** GPU-composited entrance/exit wrapper for feed posts, research papers, and notifications. */
export function MotionFeedItem({
  children,
  index = 0,
  className,
}: MotionFeedItemProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: getFeedItemTransition(index) }}
      exit={{
        opacity: 0,
        scale: 0.985,
        transition: { duration: MOTION_DURATION.instant, ease: MOTION_EASE.exit },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

/** Image wrapper with smooth opacity fade-in once decoded inside aspect-locked containers. */
export function SmoothImage({ className = "", onLoad, alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Image
      alt={alt}
      {...props}
      onLoad={(event) => {
        setLoaded(true);
        onLoad?.(event);
      }}
      className={`${className} transition-opacity duration-200 ease-out ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
