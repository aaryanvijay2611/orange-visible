// Shared sidebar sizing constants, localStorage persistence helpers, and pre-paint script to prevent hydration flash.

export const SIDEBAR_STORAGE_KEY = "orange-sidebar";
export const SIDEBAR_MIN_WIDTH = 220;
export const SIDEBAR_MAX_WIDTH = 360;
export const SIDEBAR_DEFAULT_WIDTH = 252;
export const SIDEBAR_SNAP_WIDTH = 140;
export const SIDEBAR_RAIL_WIDTH = 72;
export const SIDEBAR_STEP_PX = 16;

export type SidebarVisualState = "expanded" | "collapsed" | "peek";

export interface SidebarPersistedState {
  width: number;
  collapsed: boolean;
}

export const DEFAULT_SIDEBAR_STATE: SidebarPersistedState = {
  width: SIDEBAR_DEFAULT_WIDTH,
  collapsed: false,
};

export function clampSidebarWidth(value: number): number {
  if (!Number.isFinite(value)) return SIDEBAR_DEFAULT_WIDTH;
  return Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, Math.round(value)));
}

/** Reads { width, collapsed } from localStorage, ignoring any legacy fields such as pinned. */
export function readPersistedSidebarState(): SidebarPersistedState {
  if (typeof window === "undefined") return DEFAULT_SIDEBAR_STATE;
  try {
    const raw = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (!raw) return DEFAULT_SIDEBAR_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEFAULT_SIDEBAR_STATE;

    const record = parsed as Record<string, unknown>;
    const width =
      typeof record.width === "number"
        ? clampSidebarWidth(record.width)
        : SIDEBAR_DEFAULT_WIDTH;
    const collapsed =
      typeof record.collapsed === "boolean" ? record.collapsed : false;

    return { width, collapsed };
  } catch {
    return DEFAULT_SIDEBAR_STATE;
  }
}

/** Persists { width, collapsed } under one localStorage key, ignoring storage errors. */
export function writePersistedSidebarState(state: SidebarPersistedState): void {
  if (typeof window === "undefined") return;
  try {
    const payload: SidebarPersistedState = {
      width: clampSidebarWidth(state.width),
      collapsed: state.collapsed,
    };
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage write errors (e.g. private browsing or quota limits).
  }
}

/** Synchronous head script that applies saved width & collapsed marker before first paint. */
export const SIDEBAR_PRE_PAINT_SCRIPT = `(function(){try{var raw=localStorage.getItem("${SIDEBAR_STORAGE_KEY}");var w=${SIDEBAR_DEFAULT_WIDTH};var c=false;if(raw){var s=JSON.parse(raw);if(s&&typeof s==="object"){if(typeof s.width==="number"&&isFinite(s.width)){w=Math.min(${SIDEBAR_MAX_WIDTH},Math.max(${SIDEBAR_MIN_WIDTH},Math.round(s.width)))}if(typeof s.collapsed==="boolean"){c=s.collapsed}}}var r=document.documentElement;r.style.setProperty("--w",w+"px");if(c){r.dataset.sidebarPre="collapsed"}}catch(e){}})();`;
