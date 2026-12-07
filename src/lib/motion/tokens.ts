// Centralized Motion tokens, spring physics, easing curves, and reusable variants for ORANGE.
import type { Transition, Variants } from "motion/react";

/** Crisp, Apple/Linear-inspired duration tokens (in seconds). */
export const MOTION_DURATION = {
  instant: 0.12,
  fast: 0.16,
  normal: 0.2,
  moderate: 0.24,
} as const;

/** Decelerating easing curves tuned for responsive UI transitions. */
export const MOTION_EASE = {
  standard: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
};

/** Spring configurations: critically damped, zero distracting bounce. */
export const MOTION_SPRING = {
  snappy: {
    type: "spring",
    stiffness: 520,
    damping: 38,
    mass: 0.8,
  } satisfies Transition,
  gentle: {
    type: "spring",
    stiffness: 380,
    damping: 32,
    mass: 0.9,
  } satisfies Transition,
} as const;

/** Subtle tactile press feedback for interactive controls. */
export const MOTION_TAP = {
  scale: 0.975,
  transition: { duration: MOTION_DURATION.instant, ease: MOTION_EASE.standard },
} as const;

export const PAGE_VARIANTS: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.fast,
      ease: MOTION_EASE.standard,
    },
  },
};

export const POPOVER_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.96, y: -4 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.instant,
      ease: MOTION_EASE.standard,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: -3,
    transition: {
      duration: MOTION_DURATION.instant,
      ease: MOTION_EASE.exit,
    },
  },
};

export const MODAL_BACKDROP_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.standard },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATION.instant, ease: MOTION_EASE.exit },
  },
};

export const MODAL_PANEL_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.97, y: 8 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_SPRING.gentle,
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: 4,
    transition: { duration: MOTION_DURATION.instant, ease: MOTION_EASE.exit },
  },
};

export const TOAST_VARIANTS: Variants = {
  initial: { opacity: 0, y: 12, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: MOTION_SPRING.gentle,
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.97,
    transition: { duration: MOTION_DURATION.instant, ease: MOTION_EASE.exit },
  },
};

/** Caps stagger delay so long feeds (20+ items) never stall or queue excessive animations. */
export function getFeedItemTransition(index: number): Transition {
  const cappedDelay = index < 6 ? index * 0.024 : 0;
  return {
    duration: MOTION_DURATION.normal,
    delay: cappedDelay,
    ease: MOTION_EASE.standard,
  };
}
