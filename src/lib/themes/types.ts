// Centralized TypeScript contracts for ORANGE's extensible multi-preset theme engine.

export type ThemeMode = "dark" | "light";

/**
 * Extensible preset identifier. New presets added to THEME_PRESETS in
 * `src/lib/themes/registry.ts` automatically work across CSS, validation,
 * persistence, and the Profile Theme & Appearance UI.
 */
export type ThemeId = string;

export interface ThemeTokens {
  // Core palette & surface hierarchy
  bgBase: string;
  bgRail: string;
  bgSurface: string;
  bgSurfaceElevated: string;
  bgPanel: string;
  bgPanelStrong: string;
  bgPanelSoft: string;
  bgPill: string;

  // Brand & semantic accents
  primary: string;
  primaryDeep: string;
  primaryFg: string;
  primarySoft: string;
  primaryBorder: string;
  primaryText: string;
  accentFill: string;
  accentText: string;
  brandColor: string;

  secondary: string;
  secondaryDeep: string;
  secondarySoft: string;
  secondaryBorder: string;
  secondaryText: string;

  // Typography
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  // Borders
  borderSubtle: string;
  borderControl: string;
  borderStrong: string;

  // Semantic danger
  danger: string;
  dangerFill: string;
  dangerHover: string;

  // Elevation, blur & atmospheric background
  panelBlur: string;
  shadow: string;
  shadowCard: string;
  shadowFloating: string;
  sidebarPeekShadow: string;
  bodyBgImage: string;
  bodyDotImage: string;
  bodyDotOpacity: string;

  // Interactive surfaces & components
  createBtnBg: string;
  createBtnShadow: string;
  officialCardBg: string;
  officialCardBorder: string;
  newsCardBg: string;
  newsCardHoverBorder: string;
  fieldBg: string;
  selectOptionBg: string;
  modalBg: string;
  navBottomBg: string;
  navBottomShadow: string;
  navCreateBorder: string;
  navActiveIcon: string;
  dotBorder: string;
  skeletonBg: string;
  skeletonShine: string;
  backdrop: string;
  backdropStrong: string;
  focusRingSoft: string;
  mediaOverlayBg: string;
  discoverFallbackBg: string;
  colorPeach: string;

  // Initials avatar fallback & semantic category badges
  avatarGradDefault: string;
  avatarGradOrange: string;
  avatarFgDefault: string;
  avatarFgOrange: string;
  badgeCreativeBg: string;
  badgeCreativeText: string;
  badgeCreativeBorder: string;
  badgeProjectBg: string;
  badgeProjectText: string;
  badgeProjectBorder: string;
}

export interface ThemePreset {
  id: ThemeId;
  name: string;
  mode: ThemeMode;
  tagline: string;
  description: string;
  badgeLabel?: string;
  contrastNote?: string;
  swatches: [string, string, string, string];
  tokens: ThemeTokens;
}

export interface ThemePreferences {
  mode: ThemeMode;
  darkThemeId: ThemeId;
  lightThemeId: ThemeId;
}
