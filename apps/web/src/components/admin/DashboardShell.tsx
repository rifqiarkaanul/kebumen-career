"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";

interface NavItem {
  href: string;
  label: string;
  exact?: boolean;
  icon: string;
}

const WORKSPACE_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", exact: true, icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" },
  { href: "/admin/automation", label: "Automation", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
  { href: "/admin/jobs", label: "Job Listings", icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" },
  { href: "/admin/sources", label: "Data Sources", icon: "M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" },
  { href: "/admin/content", label: "Content Studio", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { href: "/admin/publishing", label: "Publishing", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { href: "/admin/analytics", label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
];

const SYSTEM_NAV: NavItem[] = [
  { href: "/admin/logs", label: "Execution Logs", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { href: "/admin/notifications", label: "Notifications", icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" },
  { href: "/admin/usage", label: "Resource Usage", icon: "M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" },
  { href: "/admin/settings", label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" },
];

function NavIcon({ d }: { d: string }) {
  return (
    <svg
      className="h-4 w-4 shrink-0 opacity-70"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

function SidebarToggleIcon() {
  return (
    <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path strokeLinecap="round" d="M9 4v16" />
    </svg>
  );
}

export function DashboardShell({
  adminEmail,
  adminRole,
  children,
}: {
  adminEmail: string;
  adminRole: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/v1/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const initials = adminEmail.slice(0, 2).toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#f9f9f9] dark:bg-[#171717] border-r border-black/[0.06] dark:border-white/[0.08] select-none">
      {/* Clean ChatGPT-style seamless top bar (no harsh black divider) */}
      <div className="flex h-14 items-center justify-between px-3">
        <Link
          href="/admin"
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-[11px] font-bold tracking-tight">
            KC
          </span>
          <span className="text-[14px] font-semibold tracking-tight">Kebumen Career</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setMobileOpen(false);
          }}
          aria-label="Tutup sidebar"
          title="Tutup sidebar"
          className="rounded-lg p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-black/[0.05] dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/[0.08] transition-colors"
        >
          <SidebarToggleIcon />
        </button>
      </div>

      {/* Scrollable navigation groups */}
      <nav aria-label="Navigasi Internal Dashboard" className="flex-1 overflow-y-auto px-2.5 py-2 space-y-5">
        <div className="space-y-0.5">
          <p className="px-2.5 pb-1 text-[11px] font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            Workspace
          </p>
          {WORKSPACE_NAV.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors ${
                  active
                    ? "bg-black/[0.07] dark:bg-white/[0.10] font-medium text-neutral-950 dark:text-white"
                    : "text-neutral-600 dark:text-neutral-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-neutral-950 dark:hover:text-white"
                }`}
              >
                <NavIcon d={item.icon} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="space-y-0.5">
          <p className="px-2.5 pb-1 text-[11px] font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            System
          </p>
          {SYSTEM_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors ${
                  active
                    ? "bg-black/[0.07] dark:bg-white/[0.10] font-medium text-neutral-950 dark:text-white"
                    : "text-neutral-600 dark:text-neutral-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-neutral-950 dark:hover:text-white"
                }`}
              >
                <NavIcon d={item.icon} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom pinned account footer */}
      <div className="border-t border-black/[0.06] dark:border-white/[0.08] p-3 space-y-2.5">
        <div className="flex items-center gap-2.5 px-1">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-800 text-xs font-semibold">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium truncate">{adminEmail}</p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <Badge color="secondary">{adminRole}</Badge>
              <Link href="/" className="text-[11px] text-secondary hover:underline">
                Web Publik ↗
              </Link>
            </div>
          </div>
        </div>
        <Button color="secondary" variant="outline" size="sm" className="w-full" onClick={handleLogout}>
          Keluar
        </Button>
      </div>
    </div>
  );

  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="h-screen w-screen flex overflow-hidden">
        {sidebarOpen && (
          <aside className="hidden lg:block w-[256px] shrink-0 h-full">
            {sidebarContent}
          </aside>
        )}

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="w-[256px] h-full shadow-xl">{sidebarContent}</div>
            <button
              type="button"
              aria-label="Tutup menu"
              className="flex-1 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}

        {/* Full-frame main canvas */}
        <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
          {/* Minimal floating controls when sidebar is collapsed or on mobile */}
          {(!sidebarOpen || true) && (
            <div className="h-12 shrink-0 px-4 sm:px-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Buka menu sidebar"
                  className="lg:hidden rounded-lg p-1.5 text-neutral-500 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                >
                  <SidebarToggleIcon />
                </button>
                {!sidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    aria-label="Buka sidebar"
                    title="Buka sidebar"
                    className="hidden lg:inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-neutral-500 hover:text-neutral-900 hover:bg-black/[0.05] dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/[0.08]"
                  >
                    <SidebarToggleIcon />
                    <span>Menu</span>
                  </button>
                )}
              </div>
              <Badge color="secondary">Free Tier · $0/bln</Badge>
            </div>
          )}

          <main className="flex-1 overflow-y-auto px-4 sm:px-8 pb-10">
            <div className="mx-auto w-full max-w-5xl space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </AppsSDKUIProvider>
  );
}
