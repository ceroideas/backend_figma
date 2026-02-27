"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  BarChart3,
  Database,
  ArrowLeft,
  Shield,
} from "lucide-react";

const TABS = [
  { key: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "/admin/users", label: "Users", icon: Users },
  { key: "/admin/projects", label: "Projects", icon: FolderKanban },
  { key: "/admin/simulations", label: "Simulations", icon: BarChart3 },
  { key: "/admin/database", label: "Database", icon: Database },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  const activeKey =
    TABS.find((t) => pathname.startsWith(t.key))?.key ?? TABS[0].key;

  return (
    <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-neutral-100">
      <div className="flex items-center justify-between px-6 h-12">
        {/* Back to app */}
        <Link
          href="/projects"
          className="flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-neutral-600 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to App
        </Link>

        {/* Tabs */}
        <nav className="flex items-center gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeKey === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.key}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors relative ${
                  isActive
                    ? "text-neutral-900"
                    : "text-neutral-400 hover:text-neutral-600"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="admin-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-900 rounded-full"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Admin badge */}
        <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
          <Shield className="h-3.5 w-3.5" />
          Admin
        </div>
      </div>
    </div>
  );
}
