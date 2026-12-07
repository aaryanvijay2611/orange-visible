// Signed-in navigation shell with collapsible/hover-peek/resizable desktop sidebar, desktop topbar, and preserved mobile navigation.
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronsUpDown,
  Coffee,
  Home,
  LogOut,
  Moon,
  Plus,
  Shield,
  Sun,
  User,
  Users,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import type { Profile, Role } from "@/types/database";
import { signOut } from "@/lib/auth/actions";
import {
  MOTION_DURATION,
  MOTION_TAP,
  POPOVER_VARIANTS,
} from "@/lib/motion/tokens";
import {
  clampSidebarWidth,
  DEFAULT_SIDEBAR_STATE,
  readPersistedSidebarState,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_SNAP_WIDTH,
  SIDEBAR_STEP_PX,
  writePersistedSidebarState,
  type SidebarPersistedState,
  type SidebarVisualState,
} from "@/lib/sidebar/state";
import { MotionPage } from "@/components/motion/primitives";
import { useTheme } from "@/components/theme/theme-provider";
import { getThemePreset } from "@/lib/themes/registry";
import { Avatar, BrandWordmark, ToastProvider } from "@/components/ui";

export interface AppShellProps {
  profile: Pick<Profile, "full_name" | "email" | "role" | "avatar_url">;
  unreadOfficialCount: number;
  children: ReactNode;
}

const PRIMARY_LINKS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/clubs", label: "Clubs", Icon: Users },
  { href: "/research", label: "Research", Icon: BookOpen },
] as const;

const MOBILE_PRIMARY_LEFT = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/clubs", label: "Clubs", Icon: Users },
] as const;

const MOBILE_PRIMARY_RIGHT = [
  { href: "/research", label: "Research", Icon: BookOpen },
  { href: "/profile", label: "Profile", Icon: User },
] as const;

const FEED_CHANNELS = [
  { key: "official", label: "Official" },
  { key: "project", label: "Projects" },
  { key: "creative", label: "Creative" },
  { key: "campus", label: "Campus" },
] as const;

function SidebarNavList({
  role,
  unreadOfficialCount,
}: {
  role: Role;
  unreadOfficialCount: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category");
  const officialBadgeLabel =
    unreadOfficialCount > 9 ? "9+" : String(unreadOfficialCount);

  function isPrimaryActive(href: string): boolean {
    if (href === "/") return pathname === "/" && !activeCategory;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      {PRIMARY_LINKS.map(({ href, label, Icon }) => {
        const active = isPrimaryActive(href);
        return (
          <Link
            key={href}
            href={href}
            data-active={active ? "true" : undefined}
            className={`sidebar-item relative flex h-[42px] min-h-[42px] w-full items-center gap-[14px] rounded-[10px] px-[14px] text-left text-[14px] no-underline transition-colors duration-150 ${
              active
                ? "bg-[var(--pill-orange-bg)] font-semibold text-[var(--text)]"
                : "font-medium text-[var(--muted)] hover:bg-[var(--pill-orange-bg)] hover:text-[var(--text)]"
            }`}
          >
            <Icon
              className={`h-5 w-5 shrink-0 ${active ? "text-[var(--nav-active-icon)]" : ""}`}
              strokeWidth={1.7}
              aria-hidden="true"
            />
            <span className="sidebar-fade truncate">{label}</span>
          </Link>
        );
      })}

      {role === "admin" && (
        <Link
          href="/admin"
          data-active={isPrimaryActive("/admin") ? "true" : undefined}
          className={`sidebar-item relative flex h-[42px] min-h-[42px] w-full items-center gap-[14px] rounded-[10px] px-[14px] text-left text-[14px] no-underline transition-colors duration-150 ${
            isPrimaryActive("/admin")
              ? "bg-[var(--pill-orange-bg)] font-semibold text-[var(--text)]"
              : "font-medium text-[var(--muted)] hover:bg-[var(--pill-orange-bg)] hover:text-[var(--text)]"
          }`}
        >
          <Shield
            className={`h-5 w-5 shrink-0 ${isPrimaryActive("/admin") ? "text-[var(--nav-active-icon)]" : ""}`}
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <span className="sidebar-fade truncate">Admin</span>
        </Link>
      )}

      <div className="sidebar-group mt-5 mb-1 flex h-[22px] flex-none items-center justify-between px-[14px] text-[12px] font-semibold text-[var(--muted)]">
        <span className="sidebar-fade">Channels</span>
      </div>

      {FEED_CHANNELS.map(({ key, label }) => {
        const active = pathname === "/" && activeCategory === key;
        const isUnread = key === "official" && unreadOfficialCount > 0;
        return (
          <Link
            key={key}
            href={`/?category=${key}`}
            data-active={active ? "true" : undefined}
            data-unread={isUnread ? "true" : undefined}
            className={`sidebar-item relative flex h-[42px] min-h-[42px] w-full items-center gap-[14px] rounded-[10px] px-[14px] text-left text-[14px] no-underline transition-colors duration-150 ${
              active
                ? "bg-[var(--pill-orange-bg)] text-[var(--text)]"
                : "text-[var(--muted)] hover:bg-[var(--pill-orange-bg)] hover:text-[var(--text)]"
            } ${isUnread ? "font-bold text-[var(--text)]" : active ? "font-semibold" : "font-medium"}`}
          >
            <span
              className={`sidebar-hash w-5 flex-none text-center text-[16px] leading-none font-semibold ${
                isUnread ? "text-[var(--pill-orange-text)]" : ""
              }`}
              aria-hidden="true"
            >
              #
            </span>
            <span className="sidebar-fade truncate">{label}</span>
            {isUnread && (
              <>
                <span
                  className="sidebar-pip absolute top-2 left-[30px] h-2 w-2 rounded-full border-2 border-[var(--bg-rail)] bg-[var(--orange)]"
                  aria-hidden="true"
                />
                <span className="sidebar-fade sidebar-count ml-auto min-w-[20px] rounded-[10px] bg-[var(--orange)] px-[7px] py-px text-center text-[11px] leading-[1.4] font-bold text-[var(--primary-fg)]">
                  {officialBadgeLabel}
                </span>
              </>
            )}
          </Link>
        );
      })}
    </>
  );
}

export function AppShell({
  profile,
  unreadOfficialCount,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const { theme, preferences, toggleTheme } = useTheme();
  const lightPresetName =
    getThemePreset(preferences.lightThemeId)?.name ?? "Light";
  const darkPresetName =
    getThemePreset(preferences.darkThemeId)?.name ?? "Dark";
  const [sidebarState, setSidebarState] =
    useState<SidebarPersistedState>(DEFAULT_SIDEBAR_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [transitionsReady, setTransitionsReady] = useState(false);
  const [hover, setHover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [sidebarMenuOpen, setSidebarMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dateText, setDateText] = useState("");
  const [greeting, setGreeting] = useState("Good morning");

  const sidebarRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const sidebarMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef<SidebarPersistedState>(DEFAULT_SIDEBAR_STATE);
  const hoverRef = useRef(false);
  const armedRef = useRef(true);
  const draggingRef = useRef(false);
  const sidebarMenuOpenRef = useRef(false);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const displayName = profile.full_name || profile.email || "Member";
  const firstName = profile.full_name ? profile.full_name.trim().split(/\s+/)[0] : "";
  const visibleBadgeCount = pathname === "/notifications" ? 0 : unreadOfficialCount;
  const badgeLabel = visibleBadgeCount > 9 ? "9+" : String(visibleBadgeCount);

  const visualState: SidebarVisualState = !sidebarState.collapsed
    ? "expanded"
    : hover
      ? "peek"
      : "collapsed";
  const toggleLabel = sidebarState.collapsed ? "Expand sidebar" : "Collapse sidebar";

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  const commitSidebarState = useCallback((next: SidebarPersistedState) => {
    const normalized: SidebarPersistedState = {
      width: clampSidebarWidth(next.width),
      collapsed: next.collapsed,
    };
    stateRef.current = normalized;
    setSidebarState(normalized);
    document.documentElement.style.setProperty("--w", `${normalized.width}px`);
    writePersistedSidebarState(normalized);
  }, []);

  const scheduleLeave = useCallback(() => {
    clearLeaveTimer();
    leaveTimerRef.current = setTimeout(() => {
      leaveTimerRef.current = null;
      const sb = sidebarRef.current;
      if (
        !stateRef.current.collapsed ||
        draggingRef.current ||
        sidebarMenuOpenRef.current ||
        (sb && (sb.matches(":hover") || sb.querySelector(":focus-visible")))
      ) {
        return;
      }
      hoverRef.current = false;
      setHover(false);
    }, 150);
  }, [clearLeaveTimer]);

  const enterPeek = useCallback(
    (viaPointer: boolean) => {
      if (!stateRef.current.collapsed || (viaPointer && !armedRef.current)) {
        return;
      }
      clearLeaveTimer();
      if (!hoverRef.current) {
        hoverRef.current = true;
        setHover(true);
      }
    },
    [clearLeaveTimer]
  );

  const setCollapsedState = useCallback(
    (nextCollapsed: boolean, fromPointer: boolean) => {
      clearLeaveTimer();
      hoverRef.current = false;
      setHover(false);
      // Prevent immediate re-open under stationary pointer after clicking collapse.
      if (nextCollapsed && fromPointer) {
        armedRef.current = false;
      } else if (!nextCollapsed) {
        armedRef.current = true;
      }
      if (nextCollapsed) {
        sidebarMenuOpenRef.current = false;
        setSidebarMenuOpen(false);
      }
      commitSidebarState({
        width: stateRef.current.width,
        collapsed: nextCollapsed,
      });
    },
    [clearLeaveTimer, commitSidebarState]
  );

  // Sync persisted sidebar state synchronously before paint while keeping initial SSR/client HTML identical.
  useLayoutEffect(() => {
    const saved = readPersistedSidebarState();
    stateRef.current = saved;
    document.documentElement.style.setProperty("--w", `${saved.width}px`);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSidebarState(saved);
    setHydrated(true);
  }, []);

  useLayoutEffect(() => {
    if (!hydrated) return;
    delete document.documentElement.dataset.sidebarPre;
  }, [hydrated]);

  // Enable CSS transitions only after initial hydrated layout settles.
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setTransitionsReady(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const now = new Date();
      const hour = now.getHours();
      setGreeting(
        hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
      );
      setDateText(
        new Intl.DateTimeFormat("en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }).format(now)
      );
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "b"
      ) {
        if (window.innerWidth < 768) return;
        event.preventDefault();
        setCollapsedState(!stateRef.current.collapsed, false);
        return;
      }
      if (event.key === "Escape") {
        const hadSidebarMenu = sidebarMenuOpenRef.current;
        sidebarMenuOpenRef.current = false;
        setSidebarMenuOpen(false);
        setMobileMenuOpen(false);
        if (hadSidebarMenu) {
          scheduleLeave();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [scheduleLeave, setCollapsedState]);

  useEffect(() => {
    if (!sidebarMenuOpen && !mobileMenuOpen) return;
    function handleOutsideMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        sidebarMenuOpenRef.current &&
        sidebarMenuRef.current &&
        !sidebarMenuRef.current.contains(target)
      ) {
        sidebarMenuOpenRef.current = false;
        setSidebarMenuOpen(false);
        scheduleLeave();
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("mousedown", handleOutsideMouseDown);
    return () => window.removeEventListener("mousedown", handleOutsideMouseDown);
  }, [mobileMenuOpen, scheduleLeave, sidebarMenuOpen]);

  useEffect(() => {
    return () => {
      clearLeaveTimer();
      document.body.classList.remove("sidebar-dragging");
    };
  }, [clearLeaveTimer]);

  function handleToggleClick(event: React.MouseEvent<HTMLButtonElement>) {
    const fromPointer = event.detail > 0;
    setCollapsedState(!stateRef.current.collapsed, fromPointer);
    if (fromPointer) {
      event.currentTarget.blur();
    }
  }

  function handleSidebarMenuToggle() {
    const next = !sidebarMenuOpenRef.current;
    sidebarMenuOpenRef.current = next;
    setSidebarMenuOpen(next);
    if (!next) {
      scheduleLeave();
    }
  }

  function closeSidebarMenu() {
    sidebarMenuOpenRef.current = false;
    setSidebarMenuOpen(false);
    scheduleLeave();
  }

  function handleGripPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (window.innerWidth < 768) return;
    draggingRef.current = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    document.body.classList.add("sidebar-dragging");
    event.preventDefault();
  }

  function handleGripPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    if (event.clientX < SIDEBAR_SNAP_WIDTH) {
      draggingRef.current = false;
      setDragging(false);
      document.body.classList.remove("sidebar-dragging");
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Pointer capture may already be released.
      }
      clearLeaveTimer();
      hoverRef.current = false;
      setHover(false);
      armedRef.current = false;
      sidebarMenuOpenRef.current = false;
      setSidebarMenuOpen(false);
      commitSidebarState({
        width: stateRef.current.width,
        collapsed: true,
      });
      return;
    }

    const nextWidth = clampSidebarWidth(event.clientX);
    if (nextWidth !== stateRef.current.width) {
      commitSidebarState({
        width: nextWidth,
        collapsed: stateRef.current.collapsed,
      });
    }
  }

  function handleGripPointerEnd() {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    document.body.classList.remove("sidebar-dragging");
    scheduleLeave();
  }

  function handleGripDoubleClick() {
    commitSidebarState({
      width: SIDEBAR_DEFAULT_WIDTH,
      collapsed: stateRef.current.collapsed,
    });
  }

  function handleGripKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      commitSidebarState({
        width: stateRef.current.width - SIDEBAR_STEP_PX,
        collapsed: stateRef.current.collapsed,
      });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      commitSidebarState({
        width: stateRef.current.width + SIDEBAR_STEP_PX,
        collapsed: stateRef.current.collapsed,
      });
    } else if (event.key === "Home") {
      event.preventDefault();
      commitSidebarState({
        width: SIDEBAR_MIN_WIDTH,
        collapsed: stateRef.current.collapsed,
      });
    } else if (event.key === "End") {
      event.preventDefault();
      commitSidebarState({
        width: SIDEBAR_MAX_WIDTH,
        collapsed: stateRef.current.collapsed,
      });
    }
  }

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <ToastProvider>
      <div
        data-state={visualState}
        data-sidebar-ready={transitionsReady ? "true" : undefined}
        data-dragging={dragging ? "true" : undefined}
        className="edge-shell grid w-full flex-1 grid-cols-1 gap-0 px-0 pt-0 pb-24 md:flex md:flex-row md:pb-0"
      >
        {/* Reserves horizontal offset (--w when expanded, --rail when collapsed or peek) */}
        <div className="sidebar-spacer hidden md:block md:flex-none" aria-hidden="true" />

        {/* Left Collapsible Sidebar (Desktop >= 768px) */}
        <aside
          ref={sidebarRef}
          aria-label="Main navigation"
          onMouseEnter={() => enterPeek(true)}
          onMouseLeave={() => {
            armedRef.current = true;
            scheduleLeave();
          }}
          onFocus={() => enterPeek(false)}
          onBlur={scheduleLeave}
          className="sidebar-aside hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:flex-col md:border-r md:border-[var(--line)] md:bg-[var(--bg-rail)]"
        >
          <div className="sidebar-inner flex h-full flex-col overflow-hidden px-3 pt-4 pb-3">
            <Link
              href="/"
              className="sidebar-brand mb-3.5 flex h-12 flex-none items-center rounded-[10px] px-[14px]"
              aria-label="ORANGE Home"
            >
              <BrandWordmark size="md" />
            </Link>

            <Link
              href="/create"
              aria-label="Create post"
              title={visualState === "collapsed" ? "Create post" : undefined}
              className="orange-create-btn sidebar-cta mb-[18px] flex h-[44px] flex-none items-center gap-[14px] rounded-[12px] px-[14px] text-[14px] font-bold whitespace-nowrap no-underline transition-[filter] duration-150 hover:brightness-105"
            >
              <Plus className="h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span className="sidebar-fade">Create</span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="sidebar-nav -mx-3 flex min-h-0 flex-col gap-0.5 overflow-x-hidden overflow-y-auto px-3"
            >
              <Suspense
                fallback={
                  <div className="space-y-1">
                    {PRIMARY_LINKS.map((item) => (
                      <div
                        key={item.href}
                        className="h-[42px] rounded-[10px] bg-[var(--panel-soft)]"
                      />
                    ))}
                  </div>
                }
              >
                <SidebarNavList
                  role={profile.role}
                  unreadOfficialCount={visibleBadgeCount}
                />
              </Suspense>
            </nav>

            <div
              ref={sidebarMenuRef}
              className="sidebar-profile relative mt-auto flex-none border-t border-[var(--line)] pt-2.5"
            >
              <AnimatePresence>
                {sidebarMenuOpen && (
                  <m.div
                    key="sidebar-account-menu"
                    role="menu"
                    initial={{ opacity: 0, scale: 0.96, y: 4 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: { duration: MOTION_DURATION.instant },
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.97,
                      y: 3,
                      transition: { duration: MOTION_DURATION.instant },
                    }}
                    className="sidebar-menu origin-bottom absolute right-0 bottom-[calc(100%+2px)] left-0 z-[45] rounded-[14px] border border-[var(--line-strong)] bg-[var(--modal-bg)] p-1.5 shadow-[var(--shadow-floating)]"
                  >
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={closeSidebarMenu}
                      className="sidebar-menu-item flex h-[38px] w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13px] font-medium text-[var(--text)] no-underline transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                    >
                      <User className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                      <span>Profile</span>
                    </Link>
                    <Link
                      href="/rules"
                      role="menuitem"
                      onClick={closeSidebarMenu}
                      className="sidebar-menu-item flex h-[38px] w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13px] font-medium text-[var(--text)] no-underline transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                    >
                      <Coffee className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                      <span>Community Rules</span>
                    </Link>
                    <hr className="my-1 border-0 border-t border-[var(--line)]" />
                    <form action={signOut}>
                      <button
                        type="submit"
                        role="menuitem"
                        className="sidebar-menu-item flex h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 bg-transparent px-2.5 text-left text-[13px] font-semibold text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                      >
                        <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Logout</span>
                      </button>
                    </form>
                  </m.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={handleSidebarMenuToggle}
                aria-haspopup="menu"
                aria-expanded={sidebarMenuOpen}
                aria-label="Account menu"
                className="sidebar-me flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] border-0 bg-transparent p-1.5 text-left transition-colors duration-150 hover:bg-[var(--panel-soft)] aria-expanded:bg-[var(--panel-soft)]"
              >
                <Avatar
                  name={displayName}
                  src={profile.avatar_url}
                  size="sm"
                  className="h-9 w-9 shrink-0"
                />
                <span className="sidebar-fade min-w-0 flex-1 text-left">
                  <span className="block truncate text-[13px] font-semibold leading-tight text-[var(--text)]">
                    {displayName}
                  </span>
                  <span className="block truncate text-[11px] font-normal leading-tight text-[var(--muted)] capitalize">
                    {profile.role.replace("_", " ")}
                  </span>
                </span>
                <ChevronsUpDown
                  className="sidebar-fade h-4 w-4 shrink-0 text-[var(--muted)]"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={handleToggleClick}
            aria-expanded={!sidebarState.collapsed}
            aria-label={toggleLabel}
            title={`${toggleLabel} (Ctrl/Cmd+B)`}
            className="sidebar-toggle absolute top-[22px] -right-[13px] z-[2] grid h-[26px] w-[26px] cursor-pointer place-items-center rounded-full border border-[var(--line)] bg-[var(--bg-rail)] p-0 text-[var(--muted)] transition-colors duration-150"
          >
            <ChevronLeft
              className="sidebar-toggle-icon h-[14px] w-[14px]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </button>

          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
            tabIndex={0}
            aria-valuemin={SIDEBAR_MIN_WIDTH}
            aria-valuemax={SIDEBAR_MAX_WIDTH}
            aria-valuenow={sidebarState.width}
            title="Drag to resize · double-click to reset"
            onPointerDown={handleGripPointerDown}
            onPointerMove={handleGripPointerMove}
            onPointerUp={handleGripPointerEnd}
            onPointerCancel={handleGripPointerEnd}
            onDoubleClick={handleGripDoubleClick}
            onKeyDown={handleGripKeyDown}
            className="sidebar-grip absolute top-[60px] right-0 bottom-0 z-[2] hidden w-2 cursor-col-resize touch-none"
          />
        </aside>

        {/* Right Main Column */}
        <div className="flex min-w-0 flex-col gap-0 md:flex-1">
          <header className="mobile-glass-bar flex min-h-[62px] items-center justify-between gap-4 rounded-none px-3.5 py-2.5 md:min-h-[96px] md:border-b md:border-[var(--line)] md:px-6 md:py-3">
            <Link href="/" className="flex items-center md:hidden">
              <BrandWordmark size="sm" />
            </Link>

            <div className="hidden min-w-0 md:block">
              <p className="truncate text-[26px] leading-[1.15] font-extrabold tracking-[-0.8px] text-[var(--text)] lg:text-[32px]">
                {firstName ? `${greeting}, ${firstName}` : greeting}
              </p>
              <p className="mt-1 truncate text-[13px] text-[var(--muted)]">
                {dateText
                  ? `${dateText} · here's what's happening at Zenith.`
                  : "Here's what's happening at Zenith."}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {profile.role === "admin" && (
                <Link
                  href="/admin"
                  aria-label="Admin dashboard"
                  className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[13px] border border-[var(--line-strong)] bg-[var(--panel-soft)] text-[var(--text)] transition-all duration-150 hover:bg-[var(--panel-strong)] md:hidden"
                >
                  <Shield className="h-[19px] w-[19px]" aria-hidden="true" />
                </Link>
              )}

              <Link
                href="/notifications"
                aria-label={
                  visibleBadgeCount > 0
                    ? `Official notifications (${visibleBadgeCount} unread)`
                    : "Official notifications"
                }
                className="relative inline-flex h-[42px] w-[42px] items-center justify-center rounded-[13px] border border-[var(--line-strong)] bg-[var(--panel-soft)] text-[var(--text)] transition-all duration-150 hover:-translate-y-px hover:bg-[var(--panel-strong)] md:h-[46px] md:w-[46px] md:rounded-[15px]"
              >
                <Bell className="h-[19px] w-[19px]" aria-hidden="true" />
                <AnimatePresence>
                  {visibleBadgeCount > 0 && (
                    <m.span
                      key="notif-badge"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: MOTION_DURATION.instant }}
                      className="absolute top-1.5 right-1.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-[var(--dot-border)] bg-[var(--orange)] px-1 text-[10px] font-black text-[var(--primary-fg)]"
                    >
                      {badgeLabel}
                    </m.span>
                  )}
                </AnimatePresence>
              </Link>

              <m.button
                type="button"
                whileTap={MOTION_TAP}
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? `Switch to light mode (${lightPresetName})`
                    : `Switch to dark mode (${darkPresetName})`
                }
                title={
                  theme === "dark"
                    ? `Switch to ${lightPresetName} (Light)`
                    : `Switch to ${darkPresetName} (Dark)`
                }
                className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[13px] border border-[var(--line-strong)] bg-[var(--panel-soft)] text-[var(--text)] transition-all duration-150 hover:-translate-y-px hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)] md:h-[46px] md:w-[46px] md:rounded-[15px]"
              >
                {theme === "dark" ? (
                  <Sun className="h-[19px] w-[19px]" aria-hidden="true" />
                ) : (
                  <Moon className="h-[19px] w-[19px]" aria-hidden="true" />
                )}
              </m.button>

              {/* Mobile account dropdown (< 768px — identical to pre-redesign mobile menu) */}
              <div ref={mobileMenuRef} className="relative md:hidden">
                <m.button
                  type="button"
                  whileTap={MOTION_TAP}
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-expanded={mobileMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Account menu"
                  className="inline-flex min-h-[42px] items-center gap-2.5 rounded-[14px] border border-transparent px-1 py-1 transition-colors duration-150 hover:border-[var(--line)] hover:bg-[var(--panel-soft)] md:px-2"
                >
                  <Avatar
                    name={displayName}
                    src={profile.avatar_url}
                    size="sm"
                    className="h-9 w-9 md:h-10 md:w-10"
                  />
                  <ChevronDown
                    className="hidden h-3.5 w-3.5 text-[var(--muted)] md:block"
                    aria-hidden="true"
                  />
                </m.button>

                <AnimatePresence>
                  {mobileMenuOpen && (
                    <m.div
                      key="mobile-account-menu"
                      role="menu"
                      variants={POPOVER_VARIANTS}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="origin-top-right absolute right-0 z-40 mt-2 w-52 rounded-[18px] border border-[var(--line-strong)] bg-[var(--modal-bg)] p-2 shadow-[var(--shadow-floating)]"
                    >
                      <div className="border-b border-[var(--line)] px-3 py-2">
                        <p className="truncate text-sm font-bold text-[var(--text)]">
                          {displayName}
                        </p>
                        <p className="text-xs text-[var(--muted)] capitalize">
                          {profile.role.replace("_", " ")}
                        </p>
                      </div>
                      <Link
                        href="/profile"
                        role="menuitem"
                        onClick={() => setMobileMenuOpen(false)}
                        className="mt-1 flex min-h-[44px] items-center gap-2 rounded-[12px] px-3 py-2 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                      >
                        <User className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                        <span>Profile</span>
                      </Link>
                      <Link
                        href="/rules"
                        role="menuitem"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-[44px] items-center gap-2 rounded-[12px] px-3 py-2 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                      >
                        <Coffee className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                        <span>Community Rules</span>
                      </Link>
                      <form action={signOut}>
                        <button
                          type="submit"
                          role="menuitem"
                          className="flex min-h-[44px] w-full items-center rounded-[12px] px-3 py-2 text-left text-sm font-semibold text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                        >
                          Logout
                        </button>
                      </form>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          <main className="flex min-w-0 flex-1 flex-col">
            <MotionPage key={pathname} className="flex flex-1 flex-col">
              {children}
            </MotionPage>
          </main>
        </div>

        {/* Mobile Floating Bottom Dock (< 768px) */}
        <nav
          aria-label="Mobile navigation"
          className="mobile-bottom-dock fixed inset-x-3 bottom-2.5 z-30 flex items-center justify-around rounded-[19px] px-1.5 py-2 md:hidden"
        >
          {MOBILE_PRIMARY_LEFT.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 text-[9.5px] font-bold transition-colors duration-150 ${
                  active ? "text-[var(--orange)]" : "text-[var(--muted)]"
                }`}
              >
                <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}

          <m.div whileTap={MOTION_TAP}>
            <Link
              href="/create"
              aria-label="Create post"
              className="orange-create-btn -mt-[22px] inline-flex h-[44px] w-[44px] items-center justify-center rounded-[14px] border-[3px] border-[var(--nav-create-border)]"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </Link>
          </m.div>

          {MOBILE_PRIMARY_RIGHT.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 text-[9.5px] font-bold transition-colors duration-150 ${
                  active ? "text-[var(--orange)]" : "text-[var(--muted)]"
                }`}
              >
                <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </ToastProvider>
  );
}
