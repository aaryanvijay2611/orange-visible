// Shared Card container component styled for the dark emerald glass and warm light themes.
import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "default" | "official" | "fun";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  flush?: boolean;
  children: ReactNode;
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: "orange-card",
  official: "orange-card-official",
  fun: "orange-card-fun",
};

export function Card({
  variant = "default",
  flush = false,
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`${flush ? "orange-card-flush" : "rounded-[20px]"} p-4 sm:p-5 transition-colors duration-150 ${CARD_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
