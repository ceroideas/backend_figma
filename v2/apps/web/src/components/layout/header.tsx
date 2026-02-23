"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <nav className="flex items-center gap-1 text-sm text-muted-foreground">
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3 w-3" />}
          {crumb.href && i < crumbs.length - 1 ? (
            <Link href={crumb.href} className="hover:text-foreground transition-colors">
              {crumb.label}
            </Link>
          ) : (
            <span className={i === crumbs.length - 1 ? "text-foreground font-medium" : ""}>
              {crumb.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Header({ title, showBack, projectName, children }: HeaderProps) {
  const router = useRouter();

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-card px-6">
      {showBack && (
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      )}
      <div className="flex flex-col justify-center">
        <Breadcrumbs projectName={projectName} />
        <h1 className="text-lg font-semibold leading-tight">{title}</h1>
      </div>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </header>
  );
}
