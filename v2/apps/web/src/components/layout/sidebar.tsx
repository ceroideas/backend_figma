"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  BarChart3,
  LogOut,
  Hammer,
  Search,
  Play,
  Grid3X3,
  TrendingDown,
  Database,
  Menu,
  X,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";

interface SidebarProps {
  isAdmin?: boolean;
}

const navItems = [
  { href: "/projects", label: "Projects", icon: FolderKanban },
];

const projectItems = [
  { route: "build", label: "Build", icon: Hammer },
  { route: "inspect", label: "Inspect", icon: Search },
  { route: "simulate", label: "Simulate", icon: Play },
  { route: "scenario", label: "Scenario", icon: Grid3X3 },
  { route: "waterfall", label: "Waterfall", icon: TrendingDown },
];

const adminItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/simulations", label: "Simulations", icon: BarChart3 },
  { href: "/admin/database", label: "Database", icon: Database },
];

const STORAGE_KEY = "ztris-current-project";

export function Sidebar({ isAdmin }: SidebarProps) {
  const pathname = usePathname();
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setCurrentProjectId(localStorage.getItem(STORAGE_KEY));
  }, []);

  // Detect project ID from current URL
  useEffect(() => {
    const match = pathname.match(/\/project\/(\d+)\//);
    if (match) {
      const id = match[1];
      localStorage.setItem(STORAGE_KEY, id);
      setCurrentProjectId(id);
    }
  }, [pathname]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const sidebarContent = (
    <>
      <div className="flex h-14 items-center border-b px-4 justify-between">
        <Link href="/projects" className="flex items-center gap-2 font-bold text-lg">
          <BarChart3 className="h-6 w-6" />
          {!collapsed && "Ztris"}
        </Link>
        {/* Desktop collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        {/* Mobile close */}
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:bg-accent"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3 overflow-auto">
        {!collapsed && (
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">
            Main
          </div>
        )}
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            title={collapsed ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              collapsed && "justify-center px-2",
              pathname === item.href
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {!collapsed && item.label}
          </Link>
        ))}

        {!collapsed && (
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2 mt-4">
            Project
          </div>
        )}
        {collapsed && <div className="my-2 border-t" />}
        {projectItems.map((item) => {
          const href = currentProjectId
            ? `/project/${currentProjectId}/${item.route}`
            : "#";
          const isActive = pathname.includes(`/${item.route}`);
          const disabled = !currentProjectId;

          return (
            <Link
              key={item.route}
              href={href}
              title={collapsed ? item.label : undefined}
              onClick={(e) => { if (disabled) e.preventDefault(); }}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                collapsed && "justify-center px-2",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : disabled
                    ? "text-muted-foreground/40 cursor-not-allowed"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && item.label}
            </Link>
          );
        })}

        {isAdmin && (
          <>
            {!collapsed && (
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2 mt-4">
                Admin
              </div>
            )}
            {collapsed && <div className="my-2 border-t" />}
            {adminItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  collapsed && "justify-center px-2",
                  pathname.startsWith(item.href)
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && item.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div className="border-t p-3">
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && "Logout"}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-3 left-3 z-40 md:hidden flex items-center justify-center h-10 w-10 rounded-md bg-card border shadow-sm"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 flex-col border-r bg-card transition-transform duration-200 md:hidden",
          mobileOpen ? "translate-x-0 flex" : "-translate-x-full hidden"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden md:flex h-screen flex-col border-r bg-card transition-all duration-200",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
