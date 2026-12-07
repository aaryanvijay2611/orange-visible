// Profile Theme & Appearance selector dynamically driven by the centralized theme registry.
"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Moon,
  Palette,
  Sparkles,
  Sun,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { getThemesByMode, getThemePreset } from "@/lib/themes/registry";
import type { ThemeMode, ThemePreset } from "@/lib/themes/types";
import { MOTION_DURATION, MOTION_EASE, MOTION_TAP } from "@/lib/motion/tokens";
import { useTheme } from "@/components/theme/theme-provider";
import { Badge, Button, useToast } from "@/components/ui";

interface PresetPreviewCardProps {
  preset: ThemePreset;
  activeMode: ThemeMode;
  isSavedForMode: boolean;
  isLiveActive: boolean;
  isPreviewing: boolean;
  isBusy: boolean;
  isApplyingThis: boolean;
  onPreview: (preset: ThemePreset) => void;
  onStopPreview: () => void;
  onApply: (preset: ThemePreset, switchToMode?: boolean) => void;
}

function ThemeMiniaturePreview({ preset }: { preset: ThemePreset }) {
  const { tokens } = preset;

  return (
    <div
      aria-hidden="true"
      style={{
        backgroundColor: tokens.bgBase,
        backgroundImage:
          tokens.bodyBgImage !== "none" ? tokens.bodyBgImage : undefined,
        borderColor: tokens.borderSubtle,
      }}
      className="relative flex h-[132px] w-full overflow-hidden rounded-[14px] border select-none"
    >
      {/* Left mini rail */}
      <div
        style={{
          backgroundColor: tokens.bgRail,
          borderRightColor: tokens.borderSubtle,
        }}
        className="flex w-9 shrink-0 flex-col items-center gap-2 border-r px-1.5 py-2.5"
      >
        <span
          style={{
            background: tokens.createBtnBg,
            color: tokens.primaryFg,
            boxShadow: tokens.createBtnShadow,
          }}
          className="flex h-5 w-5 items-center justify-center rounded-[6px] text-[11px] font-black"
        >
          +
        </span>
        <span
          style={{
            backgroundColor: tokens.primarySoft,
            borderLeftColor: tokens.primary,
          }}
          className="flex h-4 w-5 items-center justify-center rounded-[5px] border-l-2"
        >
          <span
            style={{ backgroundColor: tokens.navActiveIcon }}
            className="h-1.5 w-1.5 rounded-full"
          />
        </span>
        <span
          style={{ backgroundColor: tokens.textMuted }}
          className="h-1.5 w-3 rounded-full opacity-55"
        />
        <span
          style={{ backgroundColor: tokens.textMuted }}
          className="h-1.5 w-3 rounded-full opacity-40"
        />
      </div>

      {/* Right mini canvas */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5">
        {/* Mini filter pill bar */}
        <div className="flex items-center gap-1.5 overflow-hidden">
          <span
            style={{
              background: tokens.createBtnBg,
              color: tokens.primaryFg,
            }}
            className="rounded-full px-2 py-0.5 text-[8.5px] font-bold whitespace-nowrap"
          >
            For you
          </span>
          <span
            style={{
              backgroundColor: tokens.bgPill,
              color: tokens.textSecondary,
              borderColor: tokens.borderSubtle,
            }}
            className="rounded-full border px-2 py-0.5 text-[8.5px] font-semibold whitespace-nowrap"
          >
            Research
          </span>
          <span
            style={{
              backgroundColor: tokens.bgPill,
              color: tokens.textSecondary,
              borderColor: tokens.borderSubtle,
            }}
            className="rounded-full border px-2 py-0.5 text-[8.5px] font-semibold whitespace-nowrap"
          >
            Projects
          </span>
        </div>

        {/* Mini post card */}
        <div
          style={{
            background: tokens.bgPanel,
            borderColor: tokens.borderSubtle,
            boxShadow: tokens.shadowCard,
          }}
          className="flex flex-1 flex-col justify-between rounded-[10px] border p-2"
        >
          <div className="flex items-center gap-1.5">
            <span
              style={{
                backgroundColor: tokens.primarySoft,
                color: tokens.primaryText,
                borderColor: tokens.primaryBorder,
              }}
              className="rounded-full border px-1.5 py-[1px] text-[7.5px] font-bold"
            >
              Official
            </span>
            <span
              style={{
                backgroundColor: tokens.badgeCreativeBg,
                color: tokens.badgeCreativeText,
                borderColor: tokens.badgeCreativeBorder,
              }}
              className="rounded-full border px-1.5 py-[1px] text-[7.5px] font-bold"
            >
              Creative
            </span>
            <span
              style={{ color: tokens.textMuted }}
              className="ml-auto text-[7.5px] font-semibold"
            >
              3m ago
            </span>
          </div>

          <div className="space-y-1">
            <p
              style={{ color: tokens.textPrimary }}
              className="truncate text-[10px] font-bold leading-tight"
            >
              Campus Design Showcase
            </p>
            <p
              style={{ color: tokens.textSecondary }}
              className="truncate text-[8.5px] leading-tight"
            >
              High contrast, crisp hierarchy &amp; clean surfaces.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ThemePresetCard({
  preset,
  activeMode,
  isSavedForMode,
  isLiveActive,
  isPreviewing,
  isBusy,
  isApplyingThis,
  onPreview,
  onStopPreview,
  onApply,
}: PresetPreviewCardProps) {
  const sameModeAsActive = preset.mode === activeMode;

  let statusPill: string | null = null;
  if (isPreviewing) {
    statusPill = "Previewing";
  } else if (isLiveActive) {
    statusPill = "Active";
  } else if (isSavedForMode) {
    statusPill =
      preset.mode === "dark" ? "Dark default" : "Light default";
  }

  return (
    <article
      className={`flex flex-col justify-between gap-3.5 rounded-[18px] border p-3.5 transition-all duration-150 ${
        isPreviewing || isLiveActive
          ? "border-[var(--pill-orange-border)] bg-[var(--panel-strong)]"
          : isSavedForMode
            ? "border-[var(--line-strong)] bg-[var(--panel-soft)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)]"
            : "border-[var(--line)] bg-[var(--panel-soft)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)]"
      }`}
    >
      <div className="space-y-3">
        <ThemeMiniaturePreview preset={preset} />

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h3 className="truncate text-sm font-bold text-[var(--text)]">
                {preset.name}
              </h3>
              {preset.badgeLabel && (
                <Badge variant="neutral">{preset.badgeLabel}</Badge>
              )}
            </div>

            {statusPill && (
              <Badge variant={isPreviewing || isLiveActive ? "official" : "role"}>
                {statusPill}
              </Badge>
            )}
          </div>

          <p className="text-[11px] font-semibold text-[var(--muted)]">
            {preset.tagline}
          </p>
          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--muted-2)]">
            {preset.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div
            className="flex items-center gap-1.5"
            aria-label={`${preset.name} palette colors`}
          >
            {preset.swatches.map((hex, idx) => (
              <span
                key={`${preset.id}-swatch-${idx}`}
                title={hex}
                style={{ backgroundColor: hex }}
                className="h-4 w-4 rounded-full border border-[var(--line-strong)]"
              />
            ))}
          </div>
          {preset.contrastNote && (
            <span className="text-[10px] font-bold tracking-wider text-[var(--muted-2)] uppercase">
              {preset.contrastNote}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <Button
          variant="secondary"
          disabled={isBusy}
          onClick={() => (isPreviewing ? onStopPreview() : onPreview(preset))}
          className="flex-1 px-3 py-2 text-xs"
        >
          {isPreviewing ? (
            <>
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stop preview</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </>
          )}
        </Button>

        {isSavedForMode && sameModeAsActive && !isPreviewing ? (
          <Button
            variant="primary"
            disabled
            aria-pressed="true"
            className="flex-1 px-3 py-2 text-xs opacity-90"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Selected</span>
          </Button>
        ) : isSavedForMode && !sameModeAsActive ? (
          <Button
            variant="primary"
            isLoading={isApplyingThis}
            disabled={isBusy}
            onClick={() => onApply(preset, true)}
            className="flex-1 px-3 py-2 text-xs"
          >
            <span>
              Switch to {preset.mode === "dark" ? "Dark" : "Light"}
            </span>
          </Button>
        ) : (
          <Button
            variant="primary"
            isLoading={isApplyingThis}
            disabled={isBusy}
            onClick={() => onApply(preset, sameModeAsActive || isPreviewing)}
            className="flex-1 px-3 py-2 text-xs"
          >
            <span>
              {sameModeAsActive
                ? "Apply"
                : preset.mode === "dark"
                  ? "Set Dark"
                  : "Set Light"}
            </span>
          </Button>
        )}
      </div>
    </article>
  );
}

export function ThemePreferencesPanel() {
  const { showToast } = useToast();
  const {
    theme,
    preferences,
    activePreset,
    previewPreset,
    isSaving,
    setTheme,
    selectThemePreset,
    startPreview,
    stopPreview,
  } = useTheme();

  const [migrationNotice, setMigrationNotice] = useState(false);
  const [applyingThemeId, setApplyingThemeId] = useState<string | null>(null);

  const darkThemes = getThemesByMode("dark");
  const lightThemes = getThemesByMode("light");
  const savedDarkPreset = getThemePreset(preferences.darkThemeId);
  const savedLightPreset = getThemePreset(preferences.lightThemeId);

  // Clear temporary live previews if the user navigates away from Profile.
  useEffect(() => {
    return () => {
      stopPreview();
    };
  }, [stopPreview]);

  async function handleApplyPreset(
    preset: ThemePreset,
    switchToMode?: boolean
  ) {
    setApplyingThemeId(preset.id);
    try {
      const result = await selectThemePreset(preset.id, { switchToMode });
      if (result.error) {
        if (result.migrationMissing) {
          setMigrationNotice(true);
          showToast(
            `Applied ${preset.name} locally. Run migration 0010_theme_preferences.sql in Supabase for cross-device sync.`,
            "info"
          );
          return;
        }
        showToast(result.error, "error");
        return;
      }

      setMigrationNotice(false);
      showToast(
        `${preset.name} saved as your ${preset.mode === "dark" ? "Dark" : "Light"} mode theme.`,
        "success"
      );
    } finally {
      setApplyingThemeId(null);
    }
  }

  return (
    <section
      aria-labelledby="themeAppearanceTitle"
      className="glass-panel edge-panel-border-b space-y-5 p-5 md:p-6"
    >
      {/* Header & Active Mode Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[var(--orange)]" aria-hidden="true" />
            <h2
              id="themeAppearanceTitle"
              className="text-[14px] font-extrabold tracking-[0.65px] text-[var(--text)] uppercase"
            >
              Theme &amp; Appearance
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            Choose separate default presets for Dark and Light mode. Toggling modes automatically applies your chosen theme for that mode.
          </p>
        </div>

        {/* Independent Active Mode Switcher */}
        <div
          role="group"
          aria-label="Active appearance mode"
          className="inline-flex rounded-[14px] border border-[var(--line-strong)] bg-[var(--panel-soft)] p-1"
        >
          {(
            [
              {
                mode: "dark" as const,
                label: "Dark",
                presetName: savedDarkPreset?.name ?? "Dark",
                Icon: Moon,
              },
              {
                mode: "light" as const,
                label: "Light",
                presetName: savedLightPreset?.name ?? "Light",
                Icon: Sun,
              },
            ] as const
          ).map(({ mode, label, presetName, Icon }) => {
            const selected = theme === mode;
            return (
              <m.button
                key={mode}
                type="button"
                whileTap={MOTION_TAP}
                aria-pressed={selected}
                onClick={() => setTheme(mode)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-[10px] px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                  selected
                    ? "orange-create-btn"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                <span className="hidden opacity-80 sm:inline">
                  · {presetName}
                </span>
              </m.button>
            );
          })}
        </div>
      </div>

      {/* Live Preview Banner */}
      <AnimatePresence initial={false}>
        {previewPreset && (
          <m.div
            key="theme-preview-banner"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{
              duration: MOTION_DURATION.fast,
              ease: MOTION_EASE.standard,
            }}
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Sparkles
                className="h-4 w-4 shrink-0 text-[var(--pill-orange-text)]"
                aria-hidden="true"
              />
              <p className="text-xs font-medium text-[var(--text)]">
                Previewing <strong>{previewPreset.name}</strong> (
                {previewPreset.mode === "dark" ? "Dark" : "Light"} mode). Apply to save across your sessions and devices.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                disabled={isSaving}
                onClick={stopPreview}
                className="min-h-[38px] px-3 py-1.5 text-xs"
              >
                Exit preview
              </Button>
              <Button
                variant="primary"
                isLoading={isSaving}
                onClick={() => handleApplyPreset(previewPreset, true)}
                className="min-h-[38px] px-3.5 py-1.5 text-xs"
              >
                Apply &amp; save
              </Button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {migrationNotice && (
        <p
          role="note"
          className="rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-3.5 py-2.5 text-xs text-[var(--muted)]"
        >
          Your theme preference is active on this device. Run{" "}
          <code className="font-mono text-[var(--text)]">
            supabase/migrations/0010_theme_preferences.sql
          </code>{" "}
          in Supabase SQL Editor to persist across all sessions and devices.
        </p>
      )}

      {/* Dark Mode Presets */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Moon className="h-3.5 w-3.5 text-[var(--orange)]" aria-hidden="true" />
            <h3 className="text-xs font-extrabold tracking-wider text-[var(--text)] uppercase">
              Dark Mode Themes
            </h3>
          </div>
          <span className="text-[11px] font-medium text-[var(--muted-2)]">
            Selected: <strong className="text-[var(--text)]">{savedDarkPreset?.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {darkThemes.map((preset) => (
            <ThemePresetCard
              key={preset.id}
              preset={preset}
              activeMode={theme}
              isSavedForMode={preferences.darkThemeId === preset.id}
              isLiveActive={!previewPreset && activePreset.id === preset.id}
              isPreviewing={previewPreset?.id === preset.id}
              isBusy={isSaving}
              isApplyingThis={isSaving && applyingThemeId === preset.id}
              onPreview={(target) => startPreview(target.id)}
              onStopPreview={stopPreview}
              onApply={handleApplyPreset}
            />
          ))}
        </div>
      </div>

      {/* Light Mode Presets */}
      <div className="space-y-3 border-t border-[var(--line)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sun className="h-3.5 w-3.5 text-[var(--orange)]" aria-hidden="true" />
            <h3 className="text-xs font-extrabold tracking-wider text-[var(--text)] uppercase">
              Light Mode Themes
            </h3>
          </div>
          <span className="text-[11px] font-medium text-[var(--muted-2)]">
            Selected: <strong className="text-[var(--text)]">{savedLightPreset?.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {lightThemes.map((preset) => (
            <ThemePresetCard
              key={preset.id}
              preset={preset}
              activeMode={theme}
              isSavedForMode={preferences.lightThemeId === preset.id}
              isLiveActive={!previewPreset && activePreset.id === preset.id}
              isPreviewing={previewPreset?.id === preset.id}
              isBusy={isSaving}
              isApplyingThis={isSaving && applyingThemeId === preset.id}
              onPreview={(target) => startPreview(target.id)}
              onStopPreview={stopPreview}
              onApply={handleApplyPreset}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
