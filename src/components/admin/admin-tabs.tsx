// Admin dashboard navigation tabs (Users, Clubs, Reports, Posts, Research) in the glass pill style.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { m } from "motion/react";
import { MOTION_SPRING, MOTION_TAP } from "@/lib/motion/tokens";

const ADMIN_TABS = [
  { href: "/admin/users", label: "Users" },
  { href: "/admin/clubs", label: "Clubs" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/research", label: "Research" },
] as const;

export function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin sections"
      className="flex flex-wrap gap-2 border-b border-[var(--line)] pb-3"
    >
      {ADMIN_TABS.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <m.div key={tab.href} whileTap={MOTION_TAP}>
            <Link
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex min-h-[44px] items-center rounded-[14px] border px-4 py-2 text-sm font-bold transition-colors duration-150 ${
                active
                  ? "border-[var(--pill-orange-border)] text-[var(--primary-fg)]"
                  : "border-[var(--line)] bg-[var(--bg-pill)] text-[var(--muted)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              }`}
            >
              {active && (
                <m.span
                  layoutId="admin-tab-pill"
                  transition={MOTION_SPRING.snappy}
                  aria-hidden="true"
                  className="orange-create-btn absolute inset-0 rounded-[14px]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </Link>
          </m.div>
        );
      })}
    </nav>
  );
}
