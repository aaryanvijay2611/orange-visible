// Shared form fields for club tagline, 3 MB card image upload, 12 text-color presets, and live 1:1 preview.
"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import {
  CLUB_TEXT_COLOR_PRESETS,
  DEFAULT_CLUB_TEXT_COLOR,
} from "@/lib/clubs/constants";
import { TextField } from "@/components/ui";
import { ClubCard } from "./club-card";

export interface ClubAppearanceFieldsProps {
  name: string;
  emoji: string;
  tagline: string;
  onTaglineChange: (value: string) => void;
  textColor: string;
  onTextColorChange: (hex: string) => void;
  previewImageUrl: string | null;
  onSelectImage: (file: File | null) => void;
  onRemoveImage: () => void;
  disabled?: boolean;
  inputId: string;
}

export function ClubAppearanceFields({
  name,
  emoji,
  tagline,
  onTaglineChange,
  textColor,
  onTextColorChange,
  previewImageUrl,
  onSelectImage,
  onRemoveImage,
  disabled = false,
  inputId,
}: ClubAppearanceFieldsProps) {
  const activeHex = (textColor || DEFAULT_CLUB_TEXT_COLOR).toUpperCase();

  return (
    <div className="space-y-4 rounded-[16px] border border-[var(--line)] bg-[var(--panel-soft)] p-4">
      <TextField
        label="Tagline (optional)"
        maxLength={120}
        value={tagline}
        onChange={(e) => onTaglineChange(e.target.value)}
        disabled={disabled}
        placeholder="Short one-liner shown on the club card..."
      />

      <div className="grid gap-4 sm:grid-cols-[1fr_180px] sm:items-start">
        <div className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor={inputId}
              className="block text-xs font-bold text-[var(--muted)]"
            >
              Card background image (optional, max 3 MB)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor={inputId}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text)] transition-colors hover:bg-[var(--panel-strong)]"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>{previewImageUrl ? "Change image" : "Upload image"}</span>
              </label>
              <input
                id={inputId}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={disabled}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  onSelectImage(file);
                  e.target.value = "";
                }}
              />
              {previewImageUrl && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onRemoveImage}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-3 py-2 text-xs font-bold text-[var(--color-danger)] hover:bg-[var(--panel-strong)] disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--muted-2)]">
              PNG, JPEG, or WebP. Fits a 1:1 square card.
            </p>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[var(--muted)]">
              Card text color
            </span>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-6">
              {CLUB_TEXT_COLOR_PRESETS.map((preset) => {
                const isSelected = preset.hex.toUpperCase() === activeHex;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={disabled}
                    title={preset.label}
                    aria-label={`${preset.label} (${preset.hex})`}
                    aria-pressed={isSelected}
                    onClick={() => onTextColorChange(preset.hex)}
                    className={[
                      "flex h-9 w-full items-center justify-center rounded-lg border transition-all",
                      isSelected
                        ? "border-[var(--orange)] ring-2 ring-[var(--orange)] ring-offset-2 ring-offset-[var(--bg)]"
                        : "border-[var(--line-strong)] hover:scale-105",
                    ].join(" ")}
                    style={{ backgroundColor: preset.hex }}
                  >
                    <span className="sr-only">{preset.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--muted-2)]">
              Selected:{" "}
              {CLUB_TEXT_COLOR_PRESETS.find(
                (p) => p.hex.toUpperCase() === activeHex
              )?.label ?? "Pure White"}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[var(--muted-2)]">
            1:1 Card preview
          </span>
          <div className="max-w-[180px]">
            <ClubCard
              name={name}
              emoji={emoji}
              tagline={tagline}
              imageUrl={previewImageUrl}
              textColor={textColor}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
