// Admin dashboard navigation tabs (Users, Clubs, Reports, Posts, Research) with shared active pill.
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
    <nav aria-label="Admin sections" className="flex flex-wrap gap-2 border-b border-line pb-3">
      {ADMIN_TABS.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <m.div key={tab.href} whileTap={MOTION_TAP}>
            <Link
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex min-h-[44px] items-center rounded-xl border px-4 py-2 text-sm font-medium transition-colors duration-150 ${
                active
                  ? "border-accent-fill text-cream"
                  : "border-line bg-cream text-ink hover:bg-peach/40"
              }`}
            >
              {active && (
                <m.span
                  layoutId="admin-tab-pill"
                  transition={MOTION_SPRING.snappy}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-accent-fill"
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
