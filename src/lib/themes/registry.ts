// Centralized Theme Registry for ORANGE.
//
// HOW TO ADD A NEW THEME PRESET:
// 1. Append a new `ThemePreset` entry to `THEME_PRESETS` below with `mode: "dark" | "light"` and all `tokens`.
// 2. That's it! CSS variables, pre-paint zero-FOUC styling, Profile live previews,
//    Server Action validation, and cross-device persistence all pick it up automatically.

import type {
  ThemeId,
  ThemeMode,
  ThemePreferences,
  ThemePreset,
  ThemeTokens,
} from "./types";

export const THEME_PREFS_STORAGE_KEY = "orange-theme-prefs";
export const LEGACY_THEME_STORAGE_KEY = "orange-theme";

export const DEFAULT_THEME_MODE: ThemeMode = "dark";
export const DEFAULT_DARK_THEME_ID: ThemeId = "emerald-glass";
export const DEFAULT_LIGHT_THEME_ID: ThemeId = "warm-cream";

export const DEFAULT_THEME_BY_MODE: Record<ThemeMode, ThemeId> = {
  dark: DEFAULT_DARK_THEME_ID,
  light: DEFAULT_LIGHT_THEME_ID,
};

export const DEFAULT_THEME_PREFERENCES: ThemePreferences = {
  mode: DEFAULT_THEME_MODE,
  darkThemeId: DEFAULT_DARK_THEME_ID,
  lightThemeId: DEFAULT_LIGHT_THEME_ID,
};

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: "emerald-glass",
    name: "Emerald Glass",
    mode: "dark",
    tagline: "Frosted pine canvas · Soft amber",
    description:
      "Orange's original dark emerald glass theme with translucent pine surfaces, subtle glow, and warm amber highlights.",
    badgeLabel: "Default",
    contrastNote: "WCAG AA+",
    swatches: ["#17251f", "#1d3028", "#f4a261", "#8bb77b"],
    tokens: {
      bgBase: "#17251f",
      bgRail: "#1d3028",
      bgSurface: "#1d3028",
      bgSurfaceElevated: "rgba(63, 82, 72, 0.82)",
      bgPanel: "rgba(52, 70, 61, 0.58)",
      bgPanelStrong: "rgba(63, 82, 72, 0.72)",
      bgPanelSoft: "rgba(255, 255, 255, 0.055)",
      bgPill: "rgba(255, 255, 255, 0.055)",

      primary: "#f4a261",
      primaryDeep: "#e7833d",
      primaryFg: "#30261d",
      primarySoft: "rgba(244, 162, 97, 0.14)",
      primaryBorder: "rgba(244, 162, 97, 0.22)",
      primaryText: "#f7b06f",
      accentFill: "#f29a55",
      accentText: "#ffb27b",
      brandColor: "#f4a261",

      secondary: "#8bb77b",
      secondaryDeep: "#42664a",
      secondarySoft: "rgba(120, 166, 106, 0.14)",
      secondaryBorder: "rgba(120, 166, 106, 0.2)",
      secondaryText: "#a7d195",

      textPrimary: "#f7f5ed",
      textSecondary: "#b7c0b5",
      textMuted: "#8e9b90",

      borderSubtle: "rgba(239, 246, 235, 0.14)",
      borderControl: "rgba(239, 246, 235, 0.22)",
      borderStrong: "rgba(239, 246, 235, 0.22)",

      danger: "#f87171",
      dangerFill: "#b42318",
      dangerHover: "#991b1b",

      panelBlur: "22px",
      shadow: "0 18px 55px rgba(0, 0, 0, 0.18)",
      shadowCard: "0 10px 32px rgba(0, 0, 0, 0.12)",
      shadowFloating: "0 24px 70px rgba(0, 0, 0, 0.36)",
      sidebarPeekShadow: "12px 0 32px rgba(0, 0, 0, 0.28)",
      bodyBgImage:
        "radial-gradient(ellipse at 4% 5%, rgba(244, 162, 97, 0.16), transparent 34%), radial-gradient(ellipse at 92% 8%, rgba(120, 166, 106, 0.16), transparent 36%), radial-gradient(ellipse at 62% 100%, rgba(244, 162, 97, 0.07), transparent 36%)",
      bodyDotImage:
        "radial-gradient(rgba(255, 255, 255, 0.55) 0.65px, transparent 0.65px)",
      bodyDotOpacity: "0.13",

      createBtnBg: "linear-gradient(135deg, #ffc17e, #f29a55)",
      createBtnShadow: "0 8px 22px rgba(231, 131, 61, 0.22)",
      officialCardBg:
        "linear-gradient(120deg, rgba(244, 162, 97, 0.13), rgba(63, 82, 72, 0.75) 58%)",
      officialCardBorder: "rgba(244, 162, 97, 0.3)",
      newsCardBg:
        "linear-gradient(145deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.035))",
      newsCardHoverBorder: "rgba(244, 162, 97, 0.36)",
      fieldBg: "rgba(255, 255, 255, 0.055)",
      selectOptionBg: "#24372d",
      modalBg: "#1d3028",
      navBottomBg: "rgba(35, 51, 42, 0.88)",
      navBottomShadow: "0 12px 40px rgba(0, 0, 0, 0.28)",
      navCreateBorder: "#26372d",
      navActiveIcon: "#f7f5ed",
      dotBorder: "#405247",
      skeletonBg: "rgba(239, 246, 235, 0.09)",
      skeletonShine: "rgba(255, 255, 255, 0.14)",
      backdrop: "rgba(5, 12, 8, 0.6)",
      backdropStrong: "rgba(5, 12, 8, 0.85)",
      focusRingSoft: "rgba(244, 162, 97, 0.14)",
      mediaOverlayBg: "rgba(17, 28, 22, 0.65)",
      discoverFallbackBg:
        "linear-gradient(135deg, #233b30, #2f493b 52%, #4f3928)",
      colorPeach: "rgba(244, 162, 97, 0.22)",

      avatarGradDefault: "linear-gradient(145deg, #f8d5ad, #93b98b)",
      avatarGradOrange: "linear-gradient(145deg, #ffd3a6, #e99553)",
      avatarFgDefault: "#344238",
      avatarFgOrange: "#344238",
      badgeCreativeBg: "rgba(120, 166, 106, 0.14)",
      badgeCreativeText: "#a7d195",
      badgeCreativeBorder: "rgba(120, 166, 106, 0.2)",
      badgeProjectBg: "rgba(120, 166, 106, 0.14)",
      badgeProjectText: "#a7d195",
      badgeProjectBorder: "rgba(120, 166, 106, 0.2)",
    },
  },
  {
    id: "obsidian-orange",
    name: "Obsidian Orange",
    mode: "dark",
    tagline: "True OLED black · Vibrant Tangerine",
    description:
      "Ultra-deep carbon-black surfaces with crisp tonal borders and bold Tangerine accents for maximum contrast and OLED efficiency.",
    badgeLabel: "OLED Dark",
    contrastNote: "WCAG AAA",
    swatches: ["#0A0A0A", "#141414", "#FF7A00", "#EF4444"],
    tokens: {
      bgBase: "#0A0A0A",
      bgRail: "#070708",
      bgSurface: "#141414",
      bgSurfaceElevated: "#1E1E1E",
      bgPanel: "#141414",
      bgPanelStrong: "#141414",
      bgPanelSoft: "#1A1A1D",
      bgPill: "#1A1A1D",

      primary: "#FF7A00",
      primaryDeep: "#FF7A00",
      primaryFg: "#0A0A0A",
      primarySoft: "rgba(255, 122, 0, 0.15)",
      primaryBorder: "rgba(255, 122, 0, 0.35)",
      primaryText: "#FFA733",
      accentFill: "#FF7A00",
      accentText: "#FFA733",
      brandColor: "#FF7A00",

      secondary: "#EF4444",
      secondaryDeep: "#DC2626",
      secondarySoft: "rgba(255, 255, 255, 0.06)",
      secondaryBorder: "rgba(255, 255, 255, 0.12)",
      secondaryText: "#D4D4D8",

      textPrimary: "#F5F5F7",
      textSecondary: "#A1A1AA",
      textMuted: "#71717A",

      borderSubtle: "rgba(255, 255, 255, 0.08)",
      borderControl: "rgba(255, 255, 255, 0.14)",
      borderStrong: "rgba(255, 122, 0, 0.28)",

      danger: "#F87171",
      dangerFill: "#DC2626",
      dangerHover: "#B91C1C",

      panelBlur: "0px",
      shadow: "none",
      shadowCard: "none",
      shadowFloating: "0 20px 50px rgba(0, 0, 0, 0.8)",
      sidebarPeekShadow: "12px 0 32px rgba(0, 0, 0, 0.72)",
      bodyBgImage: "none",
      bodyDotImage: "none",
      bodyDotOpacity: "0",

      createBtnBg: "#FF7A00",
      createBtnShadow: "0 4px 16px rgba(255, 122, 0, 0.28)",
      officialCardBg:
        "linear-gradient(125deg, rgba(255, 122, 0, 0.14), #141414 58%)",
      officialCardBorder: "rgba(255, 122, 0, 0.35)",
      newsCardBg: "#141414",
      newsCardHoverBorder: "rgba(255, 122, 0, 0.28)",
      fieldBg: "#1A1A1D",
      selectOptionBg: "#141414",
      modalBg: "#141414",
      navBottomBg: "#070708",
      navBottomShadow: "0 -2px 24px rgba(0, 0, 0, 0.7)",
      navCreateBorder: "#070708",
      navActiveIcon: "#FF7A00",
      dotBorder: "#070708",
      skeletonBg: "rgba(255, 255, 255, 0.07)",
      skeletonShine: "rgba(255, 255, 255, 0.12)",
      backdrop: "rgba(0, 0, 0, 0.78)",
      backdropStrong: "rgba(0, 0, 0, 0.9)",
      focusRingSoft: "rgba(255, 122, 0, 0.2)",
      mediaOverlayBg: "rgba(10, 10, 10, 0.78)",
      discoverFallbackBg:
        "linear-gradient(135deg, #141414, #1E1E1E 56%, #29180B)",
      colorPeach: "rgba(255, 122, 0, 0.15)",

      avatarGradDefault: "linear-gradient(145deg, #271E1F, #1A1416)",
      avatarGradOrange: "linear-gradient(145deg, #FF9433, #FF7A00)",
      avatarFgDefault: "#F5F5F7",
      avatarFgOrange: "#0A0A0A",
      badgeCreativeBg: "rgba(239, 68, 68, 0.15)",
      badgeCreativeText: "#FCA5A5",
      badgeCreativeBorder: "rgba(239, 68, 68, 0.3)",
      badgeProjectBg: "rgba(251, 146, 60, 0.14)",
      badgeProjectText: "#FDBA74",
      badgeProjectBorder: "rgba(251, 146, 60, 0.28)",
    },
  },
  {
    id: "warm-cream",
    name: "Warm Cream",
    mode: "light",
    tagline: "Sunlit cream glass · Forest ink",
    description:
      "Orange's daytime theme pairing warm ivory frosted glass surfaces with crisp forest-green typography and burnt amber accents.",
    badgeLabel: "Default",
    contrastNote: "WCAG AA+",
    swatches: ["#f5eee5", "#fff9f3", "#f4a261", "#42664a"],
    tokens: {
      bgBase: "#f5eee5",
      bgRail: "#fff9f3",
      bgSurface: "#fff9f3",
      bgSurfaceElevated: "rgba(255, 255, 255, 0.94)",
      bgPanel: "rgba(255, 255, 255, 0.66)",
      bgPanelStrong: "rgba(255, 255, 255, 0.83)",
      bgPanelSoft: "rgba(52, 66, 56, 0.045)",
      bgPill: "rgba(52, 66, 56, 0.045)",

      primary: "#f4a261",
      primaryDeep: "#e7833d",
      primaryFg: "#30261d",
      primarySoft: "rgba(244, 162, 97, 0.2)",
      primaryBorder: "rgba(231, 131, 61, 0.35)",
      primaryText: "#b55312",
      accentFill: "#b85614",
      accentText: "#b55312",
      brandColor: "#df803e",

      secondary: "#78a66a",
      secondaryDeep: "#42664a",
      secondarySoft: "rgba(120, 166, 106, 0.18)",
      secondaryBorder: "rgba(66, 102, 74, 0.26)",
      secondaryText: "#34563b",

      textPrimary: "#344238",
      textSecondary: "#5d665d",
      textMuted: "#768076",

      borderSubtle: "rgba(67, 83, 68, 0.13)",
      borderControl: "rgba(67, 83, 68, 0.2)",
      borderStrong: "rgba(67, 83, 68, 0.22)",

      danger: "#b42318",
      dangerFill: "#b42318",
      dangerHover: "#991b1b",

      panelBlur: "22px",
      shadow: "0 16px 45px rgba(79, 63, 42, 0.08)",
      shadowCard: "0 10px 28px rgba(79, 63, 42, 0.06)",
      shadowFloating: "0 20px 52px rgba(79, 63, 42, 0.16)",
      sidebarPeekShadow: "12px 0 32px rgba(60, 40, 20, 0.12)",
      bodyBgImage:
        "radial-gradient(ellipse at 3% 3%, rgba(244, 162, 97, 0.2), transparent 35%), radial-gradient(ellipse at 95% 6%, rgba(120, 166, 106, 0.14), transparent 35%)",
      bodyDotImage:
        "radial-gradient(rgba(52, 66, 56, 0.22) 0.65px, transparent 0.65px)",
      bodyDotOpacity: "0.25",

      createBtnBg: "linear-gradient(135deg, #ffc17e, #f29a55)",
      createBtnShadow: "0 8px 22px rgba(231, 131, 61, 0.22)",
      officialCardBg:
        "linear-gradient(120deg, rgba(244, 162, 97, 0.18), rgba(255, 255, 255, 0.86) 65%)",
      officialCardBorder: "rgba(231, 131, 61, 0.35)",
      newsCardBg:
        "linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.6))",
      newsCardHoverBorder: "rgba(231, 131, 61, 0.42)",
      fieldBg: "rgba(52, 66, 56, 0.045)",
      selectOptionBg: "#fff9f3",
      modalBg: "#fff9f3",
      navBottomBg: "rgba(255, 249, 243, 0.93)",
      navBottomShadow: "0 12px 40px rgba(79, 63, 42, 0.14)",
      navCreateBorder: "#f5eee5",
      navActiveIcon: "#344238",
      dotBorder: "#fff9f3",
      skeletonBg: "rgba(52, 66, 56, 0.08)",
      skeletonShine: "rgba(255, 255, 255, 0.65)",
      backdrop: "rgba(26, 36, 30, 0.48)",
      backdropStrong: "rgba(16, 24, 19, 0.82)",
      focusRingSoft: "rgba(244, 162, 97, 0.2)",
      mediaOverlayBg: "rgba(17, 28, 22, 0.68)",
      discoverFallbackBg:
        "linear-gradient(135deg, #2b4437, #395747 52%, #63452d)",
      colorPeach: "#fce4d8",

      avatarGradDefault: "linear-gradient(145deg, #f8d5ad, #93b98b)",
      avatarGradOrange: "linear-gradient(145deg, #ffd3a6, #e99553)",
      avatarFgDefault: "#344238",
      avatarFgOrange: "#344238",
      badgeCreativeBg: "rgba(120, 166, 106, 0.18)",
      badgeCreativeText: "#34563b",
      badgeCreativeBorder: "rgba(66, 102, 74, 0.26)",
      badgeProjectBg: "rgba(120, 166, 106, 0.18)",
      badgeProjectText: "#34563b",
      badgeProjectBorder: "rgba(66, 102, 74, 0.26)",
    },
  },
];

const PRESET_MAP = new Map<ThemeId, ThemePreset>(
  THEME_PRESETS.map((preset) => [preset.id, preset])
);

export function getThemePreset(themeId: string | null | undefined): ThemePreset | null {
  if (!themeId) return null;
  return PRESET_MAP.get(themeId) ?? null;
}

export function getThemesByMode(mode: ThemeMode): ThemePreset[] {
  return THEME_PRESETS.filter((preset) => preset.mode === mode);
}

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === "dark" || value === "light";
}

export function isValidThemeForMode(
  themeId: unknown,
  mode: ThemeMode
): themeId is ThemeId {
  if (typeof themeId !== "string") return false;
  const preset = PRESET_MAP.get(themeId);
  return Boolean(preset && preset.mode === mode);
}

export function resolveThemeIdForMode(
  themeId: string | null | undefined,
  mode: ThemeMode
): ThemeId {
  return isValidThemeForMode(themeId, mode)
    ? themeId
    : DEFAULT_THEME_BY_MODE[mode];
}

export function normalizeThemePreferences(
  input?: Partial<ThemePreferences> | null
): ThemePreferences {
  const mode: ThemeMode = isValidThemeMode(input?.mode)
    ? input.mode
    : DEFAULT_THEME_MODE;
  return {
    mode,
    darkThemeId: resolveThemeIdForMode(input?.darkThemeId, "dark"),
    lightThemeId: resolveThemeIdForMode(input?.lightThemeId, "light"),
  };
}

export function resolveActiveThemePreset(prefs: ThemePreferences): ThemePreset {
  const targetId =
    prefs.mode === "light" ? prefs.lightThemeId : prefs.darkThemeId;
  return (
    getThemePreset(targetId) ??
    getThemePreset(DEFAULT_THEME_BY_MODE[prefs.mode]) ??
    THEME_PRESETS[0]
  );
}

/** Maps a preset's ThemeTokens into all CSS custom properties consumed by ORANGE. */
export function buildThemeCssVars(
  mode: ThemeMode,
  tokens: ThemeTokens
): Record<string, string> {
  return {
    "color-scheme": mode,
    "--bg": tokens.bgBase,
    "--bg-base": tokens.bgBase,
    "--bg-rail": tokens.bgRail,
    "--bg-2": tokens.bgSurface,
    "--bg-surface": tokens.bgSurface,
    "--bg-surface-elevated": tokens.bgSurfaceElevated,
    "--bg-pill": tokens.bgPill,
    "--panel": tokens.bgPanel,
    "--panel-strong": tokens.bgPanelStrong,
    "--panel-soft": tokens.bgPanelSoft,
    "--surface-hover": tokens.bgSurfaceElevated,
    "--line": tokens.borderSubtle,
    "--border-subtle": tokens.borderSubtle,
    "--line-strong": tokens.borderControl,
    "--line-hover": tokens.borderStrong,
    "--border-strong": tokens.borderStrong,
    "--text": tokens.textPrimary,
    "--text-primary": tokens.textPrimary,
    "--text-secondary": tokens.textSecondary,
    "--text-muted": tokens.textMuted,
    "--muted": tokens.textSecondary,
    "--muted-2": tokens.textMuted,
    "--orange": tokens.primary,
    "--orange-deep": tokens.primaryDeep,
    "--primary": tokens.primary,
    "--primary-fg": tokens.primaryFg,
    "--primary-soft": tokens.primarySoft,
    "--primary-border": tokens.primaryBorder,
    "--secondary": tokens.secondary,
    "--secondary-soft": tokens.secondarySoft,
    "--green": tokens.secondary,
    "--green-deep": tokens.secondaryDeep,
    "--brand-color": tokens.brandColor,
    "--pill-orange-text": tokens.primaryText,
    "--pill-orange-bg": tokens.primarySoft,
    "--pill-orange-border": tokens.primaryBorder,
    "--pill-green-text": tokens.secondaryText,
    "--pill-green-bg": tokens.secondarySoft,
    "--pill-green-border": tokens.secondaryBorder,
    "--panel-blur": tokens.panelBlur,
    "--shadow": tokens.shadow,
    "--shadow-card": tokens.shadowCard,
    "--shadow-floating": tokens.shadowFloating,
    "--sidebar-peek-shadow": tokens.sidebarPeekShadow,
    "--body-bg-image": tokens.bodyBgImage,
    "--body-dot-image": tokens.bodyDotImage,
    "--body-dot-opacity": tokens.bodyDotOpacity,
    "--create-btn-bg": tokens.createBtnBg,
    "--create-btn-fg": tokens.primaryFg,
    "--create-btn-shadow": tokens.createBtnShadow,
    "--official-card-bg": tokens.officialCardBg,
    "--official-card-border": tokens.officialCardBorder,
    "--news-card-bg": tokens.newsCardBg,
    "--news-card-hover-border": tokens.newsCardHoverBorder,
    "--field-bg": tokens.fieldBg,
    "--select-option-bg": tokens.selectOptionBg,
    "--modal-bg": tokens.modalBg,
    "--nav-bottom-bg": tokens.navBottomBg,
    "--nav-bottom-shadow": tokens.navBottomShadow,
    "--nav-create-border": tokens.navCreateBorder,
    "--nav-active-icon": tokens.navActiveIcon,
    "--dot-border": tokens.dotBorder,
    "--skeleton-bg": tokens.skeletonBg,
    "--skeleton-shine": tokens.skeletonShine,
    "--backdrop": tokens.backdrop,
    "--backdrop-strong": tokens.backdropStrong,
    "--focus-ring-soft": tokens.focusRingSoft,
    "--media-overlay-bg": tokens.mediaOverlayBg,
    "--discover-fallback-bg": tokens.discoverFallbackBg,
    "--danger-fill": tokens.dangerFill,
    "--danger-hover": tokens.dangerHover,
    "--avatar-grad-default": tokens.avatarGradDefault,
    "--avatar-grad-orange": tokens.avatarGradOrange,
    "--avatar-fg-default": tokens.avatarFgDefault,
    "--avatar-fg-orange": tokens.avatarFgOrange,
    "--badge-creative-bg": tokens.badgeCreativeBg,
    "--badge-creative-text": tokens.badgeCreativeText,
    "--badge-creative-border": tokens.badgeCreativeBorder,
    "--badge-project-bg": tokens.badgeProjectBg,
    "--badge-project-text": tokens.badgeProjectText,
    "--badge-project-border": tokens.badgeProjectBorder,

    // Semantic Tailwind bridge tokens (supports LikeButton and existing utilities)
    "--color-cream": tokens.bgSurface,
    "--color-peach": tokens.colorPeach,
    "--color-orange": tokens.primary,
    "--color-deep-orange": tokens.primaryDeep,
    "--color-accent-fill": tokens.accentFill,
    "--color-accent-text": tokens.accentText,
    "--color-green": tokens.secondary,
    "--color-dark-green": tokens.secondaryDeep,
    "--color-ink": tokens.textPrimary,
    "--color-muted": tokens.textSecondary,
    "--color-line": tokens.borderSubtle,
    "--color-danger": tokens.danger,
  };
}

/** Generates CSS blocks for every registered preset so adding a theme in TS needs zero CSS edits. */
export function generateThemeStylesheet(): string {
  const defaultPreset =
    getThemePreset(DEFAULT_DARK_THEME_ID) ?? THEME_PRESETS[0];

  const blocks = THEME_PRESETS.map((preset) => {
    const vars = buildThemeCssVars(preset.mode, preset.tokens);
    const decls = Object.entries(vars)
      .map(([prop, val]) => `${prop}:${val}`)
      .join(";");
    return `:root[data-theme="${preset.id}"]{${decls}}`;
  });

  const defaultVars = buildThemeCssVars(
    defaultPreset.mode,
    defaultPreset.tokens
  );
  const defaultDecls = Object.entries(defaultVars)
    .map(([prop, val]) => `${prop}:${val}`)
    .join(";");

  return `:root{${defaultDecls}}\n${blocks.join("\n")}`;
}

export interface PersistedThemeRecord extends ThemePreferences {
  userId?: string | null;
}

export function readPersistedThemePreferences(): PersistedThemeRecord {
  if (typeof window === "undefined") {
    return DEFAULT_THEME_PREFERENCES;
  }

  try {
    const raw = window.localStorage.getItem(THEME_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const record = parsed as Record<string, unknown>;
        const normalized = normalizeThemePreferences({
          mode: isValidThemeMode(record.mode) ? record.mode : undefined,
          darkThemeId:
            typeof record.darkThemeId === "string"
              ? record.darkThemeId
              : undefined,
          lightThemeId:
            typeof record.lightThemeId === "string"
              ? record.lightThemeId
              : undefined,
        });
        return {
          ...normalized,
          userId: typeof record.userId === "string" ? record.userId : null,
        };
      }
    }

    const legacyMode = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (isValidThemeMode(legacyMode)) {
      return normalizeThemePreferences({ mode: legacyMode });
    }
  } catch {
    // Ignore storage access errors in private browsing contexts.
  }

  return DEFAULT_THEME_PREFERENCES;
}

export function writePersistedThemePreferences(
  prefs: PersistedThemeRecord
): void {
  if (typeof window === "undefined") return;
  try {
    const normalized = normalizeThemePreferences(prefs);
    window.localStorage.setItem(
      THEME_PREFS_STORAGE_KEY,
      JSON.stringify({
        ...normalized,
        userId: prefs.userId ?? null,
      })
    );
    window.localStorage.setItem(LEGACY_THEME_STORAGE_KEY, normalized.mode);
  } catch {
    // Ignore storage write errors.
  }
}

/**
 * Generates the synchronous pre-paint inline script that prevents FOUC across
 * every registered preset, derived directly from THEME_PRESETS.
 */
export function buildThemePrePaintScript(): string {
  const darkIds = getThemesByMode("dark").map((t) => t.id);
  const lightIds = getThemesByMode("light").map((t) => t.id);
  const metaColors: Record<string, string> = {};
  for (const preset of THEME_PRESETS) {
    metaColors[preset.id] = preset.tokens.bgBase;
  }

  return `(function(){try{var dIds=${JSON.stringify(darkIds)};var lIds=${JSON.stringify(lightIds)};var colors=${JSON.stringify(metaColors)};var mode="${DEFAULT_THEME_MODE}";var dk="${DEFAULT_DARK_THEME_ID}";var lt="${DEFAULT_LIGHT_THEME_ID}";var raw=localStorage.getItem("${THEME_PREFS_STORAGE_KEY}");if(raw){var p=JSON.parse(raw);if(p&&typeof p==="object"){if(p.mode==="light"||p.mode==="dark")mode=p.mode;if(typeof p.darkThemeId==="string"&&dIds.indexOf(p.darkThemeId)!==-1)dk=p.darkThemeId;if(typeof p.lightThemeId==="string"&&lIds.indexOf(p.lightThemeId)!==-1)lt=p.lightThemeId;}}else{var leg=localStorage.getItem("${LEGACY_THEME_STORAGE_KEY}");if(leg==="light"||leg==="dark")mode=leg;}var active=mode==="light"?lt:dk;var r=document.documentElement;r.dataset.theme=active;r.dataset.themeMode=mode;if(mode==="light"){r.classList.add("light");}else{r.classList.remove("light");}var m=document.querySelector('meta[name="theme-color"]');if(m&&colors[active]){m.setAttribute("content",colors[active]);}}catch(e){}})();`;
}
