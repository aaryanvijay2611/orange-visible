// Client-only server-HTML inserter that injects the sidebar pre-paint script once during SSR without React dev <script> warnings.
"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { SIDEBAR_PRE_PAINT_SCRIPT } from "@/lib/sidebar/state";

export function SidebarPrePaintScript() {
  const insertedRef = useRef(false);

  useServerInsertedHTML(() => {
    if (insertedRef.current) return null;
    insertedRef.current = true;
    return (
      <script
        id="orange-sidebar-pre-paint"
        dangerouslySetInnerHTML={{ __html: SIDEBAR_PRE_PAINT_SCRIPT }}
      />
    );
  });

  return null;
}
