"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";

interface HeaderProps {
  title: string;
  showBack?: boolean;
  projectName?: string;
  children?: React.ReactNode;
}

function Breadcrumbs({ projectName }: { projectName?: string }) {
  const pathname = usePathname();

  const crumbs: { label: string; href?: string }[] = [
    { label: "Projects", href: "/projects" },
  ];

  const projectMatch = pathname.match(/\/project\/(\d+)(\/(.+))?/);
  if (projectMatch) {
    const projectId = projectMatch[1];
    const section = projectMatch[3];
    crumbs.push({
      label: projectName || `Project #${projectId}`,
      href: `/project/${projectId}/build`,
    });
    if (section) {
      crumbs.push({
        label: section.charAt(0).toUpperCase() + section.slice(1),
      });
    }
  }

  if (crumbs.length <= 1) return null;

  return (
    <nav className="flex items-center gap-1.5 text-sm text-neutral-400">
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
          {crumb.href && i < crumbs.length - 1 ? (
            <Link
              href={crumb.href}
              className="hover:text-neutral-600 transition-colors"
            >
              {crumb.label}
            </Link>
          ) : (
            <span
              className={
                i === crumbs.length - 1
                  ? "text-neutral-700 font-medium"
                  : ""
              }
            >
              {crumb.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Header({
  title,
  showBack,
  projectName,
  children,
}: HeaderProps) {
  const router = useRouter();

  return (
    <header className="flex h-16 items-center gap-4 border-b border-neutral-100/60 px-8 lg:px-10">
      {showBack && (
        <button
          onClick={() => router.back()}
          className="flex items-center justify-center h-9 w-9 rounded-xl text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
      )}
      <div className="flex flex-col justify-center">
        <Breadcrumbs projectName={projectName} />
        <h1 className="text-xl font-bold leading-tight text-neutral-900">
          {title}
        </h1>
      </div>
      <div className="ml-auto flex items-center gap-3">{children}</div>
    </header>
  );
}
