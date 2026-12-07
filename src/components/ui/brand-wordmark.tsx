// Signature ORANGE logo wordmark using the custom transparent pixel-O + glossy 'range' artwork.
import Image from "next/image";

export type BrandWordmarkSize = "sm" | "md" | "lg";

export interface BrandWordmarkProps {
  size?: BrandWordmarkSize;
  className?: string;
}

const SIZE_CLASSES: Record<BrandWordmarkSize, string> = {
  sm: "h-10 w-auto",
  md: "h-14 w-auto",
  lg: "h-16 w-auto",
};

export function BrandWordmark({
  size = "md",
  className = "",
}: BrandWordmarkProps) {
  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <Image
        src="/brand/orange-logo.png"
        alt="ORANGE"
        width={761}
        height={354}
        priority
        className={`${SIZE_CLASSES[size]} object-contain`}
      />
    </span>
  );
}
