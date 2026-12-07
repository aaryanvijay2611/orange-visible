// Client-only SSR inserter injecting the centralized theme CSS stylesheet and zero-FOUC pre-paint script.
"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import {
  buildThemePrePaintScript,
  generateThemeStylesheet,
} from "@/lib/themes/registry";

export const THEME_REGISTRY_STYLE_ID = "orange-theme-registry";

export function ThemePrePaintScript() {
  const insertedRef = useRef(false);

  useServerInsertedHTML(() => {
    if (insertedRef.current) return null;
    insertedRef.current = true;
    return (
      <>
        <style
          id={THEME_REGISTRY_STYLE_ID}
          dangerouslySetInnerHTML={{ __html: generateThemeStylesheet() }}
        />
        <script
          id="orange-theme-pre-paint"
          dangerouslySetInnerHTML={{ __html: buildThemePrePaintScript() }}
        />
      </>
    );
  });

  return null;
}
