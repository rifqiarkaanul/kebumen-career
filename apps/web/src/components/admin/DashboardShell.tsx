"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";

const WORKSPACE_NAV = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/automation", label: "Automation" },
  { href: "/admin/jobs", label: "Job Listings" },
  { href: "/admin/sources", label: "Data Sources" },
  { href: "/admin/content", label: "Content Studio" },
  { href: "/admin/publishing", label: "Publishing" },
  { href: "/admin/analytics", label: "Analytics" },
];

const SYSTEM_NAV = [
  { href: "/admin/logs", label: "Execution Logs" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/usage", label: "Resource Usage" },
  { href: "/admin/settings", label: "Settings" },
];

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

  async function handleLogout() {
    await fetch("/api/v1/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="min-h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
        <aside
          aria-label="Navigasi Internal Dashboard"
          className="w-full lg:w-56 shrink-0 border-b lg:border-b-0 lg:border-r border-subtle pb-4 lg:pb-0 lg:pr-5 space-y-5"
        >
          <div className="flex items-center justify-between lg:flex-col lg:items-start gap-2">
            <div>
              <p className="text-xs font-medium text-secondary uppercase tracking-wider">
                Control Center
              </p>
              <p className="text-sm font-semibold truncate max-w-[190px]">{adminEmail}</p>
            </div>
            <Badge color="secondary">{adminRole}</Badge>
          </div>

          <nav className="space-y-4">
            <div className="space-y-1">
              <p className="px-2 text-xs font-medium text-secondary uppercase tracking-wider">
                Workspace
              </p>
              <ul className="flex flex-wrap lg:flex-col gap-1">
                {WORKSPACE_NAV.map((item) => {
                  const active = isActive(item.href, item.exact);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`block rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                          active
                            ? "bg-surface-secondary font-semibold"
                            : "text-secondary hover:bg-surface-secondary/60"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-1">
              <p className="px-2 text-xs font-medium text-secondary uppercase tracking-wider">
                System
              </p>
              <ul className="flex flex-wrap lg:flex-col gap-1">
                {SYSTEM_NAV.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`block rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                          active
                            ? "bg-surface-secondary font-semibold"
                            : "text-secondary hover:bg-surface-secondary/60"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>

          <div className="pt-2 border-t border-subtle">
            <Button color="secondary" variant="outline" size="sm" onClick={handleLogout}>
              Keluar
            </Button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 space-y-6">{children}</div>
      </div>
    </AppsSDKUIProvider>
  );
}
