// Shared club card text-color presets and helpers.

export interface ClubTextColorPreset {
  id: string;
  label: string;
  hex: string;
  scrim: "dark" | "light";
}

export const DEFAULT_CLUB_TEXT_COLOR = "#FFFFFF";

export const CLUB_TEXT_COLOR_PRESETS: readonly ClubTextColorPreset[] = [
  { id: "white", label: "Pure White", hex: "#FFFFFF", scrim: "dark" },
  { id: "cream", label: "Warm Cream", hex: "#FFF9F3", scrim: "dark" },
  { id: "peach", label: "Soft Peach", hex: "#FCE4D8", scrim: "dark" },
  { id: "amber", label: "Amber Gold", hex: "#FFD166", scrim: "dark" },
  { id: "sunset", label: "Sunset Orange", hex: "#F4A261", scrim: "dark" },
  { id: "mint", label: "Mint Mist", hex: "#D8F3DC", scrim: "dark" },
  { id: "sky", label: "Sky Mist", hex: "#E0F2FE", scrim: "dark" },
  { id: "lavender", label: "Lavender Mist", hex: "#EDE9FE", scrim: "dark" },
  { id: "ink", label: "Deep Ink", hex: "#344238", scrim: "light" },
  { id: "forest", label: "Forest Green", hex: "#42664A", scrim: "light" },
  { id: "charcoal", label: "Charcoal", hex: "#1F2937", scrim: "light" },
  { id: "sienna", label: "Burnt Sienna", hex: "#9A3412", scrim: "light" },
] as const;

export const CLUB_IMAGE_MAX_BYTES = 3 * 1024 * 1024; // 3 MB

export function isValidClubTextColor(hex: string): boolean {
  return CLUB_TEXT_COLOR_PRESETS.some(
    (preset) => preset.hex.toUpperCase() === hex.trim().toUpperCase()
  );
}

export function getClubTextColorPreset(hex?: string | null): ClubTextColorPreset {
  const normalized = hex?.trim().toUpperCase();
  return (
    CLUB_TEXT_COLOR_PRESETS.find((p) => p.hex.toUpperCase() === normalized) ??
    CLUB_TEXT_COLOR_PRESETS[0]
  );
}
