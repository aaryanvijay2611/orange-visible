// Shared Card container component with soft rounded corners, thin border, and subtle shadow.
import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "default" | "official" | "fun";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: "border-line bg-cream shadow-xs",
  official: "border-deep-orange/40 bg-peach/45 shadow-xs",
  fun: "border-line bg-cream/80",
};

export function Card({
  variant = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-colors duration-150 ${CARD_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
