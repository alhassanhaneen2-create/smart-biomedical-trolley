import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Bell, Search, Menu, ShieldCheck, Activity, Info, X } from "lucide-react";
import { NAV, NOTIFICATIONS } from "./nav";
import { ROLES, PERMISSIONS, useRole, type Role } from "./role-context";
import { cn } from "@/lib/utils";

const dot: Record<string, string> = { critical: "bg-destructive", warning: "bg-warning", success: "bg-success" };

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const { role, setRole } = useRole();
  const unread = NOTIFICATIONS.filter((n) => n.level !== "success").length;

  return (
    <div className="flex min-h-screen w-full bg-background font-sans text-foreground">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen",
          open ? "flex" : "hidden",
        )}
      >
        <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <Activity className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-sidebar-accent-foreground">SBMT OS</p>
            <p className="truncate text-xs">Smart Biomedical Trolley</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {NAV.map((item) => {
            const active = path === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
                {item.title === "Notifications" && (
                  <span className="rounded-full bg-destructive px-1.5 text-xs font-semibold text-destructive-foreground">
                    {unread}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border p-4 text-xs">
          Trolley ID <span className="font-mono text-sidebar-accent-foreground">SBMT-01</span> · Firmware 2.4.1
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-border bg-secondary px-4 py-1.5 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>
            <strong className="font-semibold text-navy">DEMO MODE:</strong> Simulated analyzer readings for technical
            documentation only. Not connected to live medical hardware or patient records.
          </span>
        </div>
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-border bg-background px-4 py-3 lg:px-6">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5 text-navy" />
          </button>
          <label className="relative min-w-0 flex-1 basis-48">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search devices, asset tags, tools…"
              className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <div className="hidden items-center gap-2 md:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-medium text-success">
              <span className="h-2 w-2 rounded-full bg-success" /> System Online
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Equipment Available
            </span>
          </div>
          <div className="relative">
            <button
              onClick={() => setBell((b) => !b)}
              aria-label="Notifications"
              className="relative rounded-md border border-border p-2 hover:bg-secondary"
            >
              <Bell className="h-4 w-4 text-navy" />
              <span className="absolute -right-1 -top-1 rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                {unread}
              </span>
            </button>
            {bell && (
              <div className="absolute right-0 z-50 mt-2 w-80 rounded-md border border-border bg-popover shadow-lg">
                <p className="border-b border-border px-4 py-2 text-sm font-semibold text-navy">Notifications</p>
                <ul className="max-h-80 divide-y divide-border overflow-y-auto">
                  {NOTIFICATIONS.map((n) => (
                    <li key={n.id} className="flex gap-3 px-4 py-2.5 text-sm">
                      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", dot[n.level])} />
                      <span className="min-w-0 flex-1">{n.text}</span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{n.time}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/notifications"
                  onClick={() => setBell(false)}
                  className="block border-t border-border px-4 py-2 text-center text-sm font-medium text-primary"
                >
                  View all
                </Link>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="hidden h-4 w-4 text-primary sm:block" />
            <select
              aria-label="Demo role"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="rounded-md border border-input bg-background px-2 py-2 text-sm text-navy"
            >
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <span className="hidden rounded border border-border bg-secondary px-2 py-1 text-xs text-muted-foreground xl:inline">
              {PERMISSIONS[role].label}
            </span>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
