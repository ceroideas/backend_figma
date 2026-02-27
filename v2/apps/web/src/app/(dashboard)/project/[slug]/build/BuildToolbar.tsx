"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  Plus,
  ArrowLeft,
  Download,
  Upload,
  FileSpreadsheet,
  MoreHorizontal,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { EducationButton } from "@/components/education/education-button";

interface BuildToolbarProps {
  projectId: string;
  slug: string;
  projectName: string;
  showOntologyPanel?: boolean;
  onGoBack: () => void;
  onNewTree: () => void;
  onImport: (data: Record<string, unknown>) => void;
  onDownload: () => void;
  onToggleOntologies?: () => void;
}

export function BuildToolbar({
  projectId,
  slug,
  projectName,
  showOntologyPanel,
  onGoBack,
  onNewTree,
  onImport,
  onDownload,
  onToggleOntologies,
}: BuildToolbarProps) {
  const [showMenu, setShowMenu] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        onImport(data);
      } catch {
        toast.error("Invalid JSON file");
      }
    };
    reader.readAsText(files[0]);
    event.target.value = "";
  }

  return (
    <div className="flex items-center justify-between h-16 px-6 lg:px-8 shrink-0">
      {/* Left: back + name */}
      <div className="flex items-center gap-4">
        <button
          onClick={onGoBack}
          className="flex items-center justify-center w-9 h-9 rounded-xl text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h1 className="text-2xl font-bold text-neutral-900 truncate max-w-[240px] lg:max-w-[500px]">
          {projectName}
        </h1>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        <EducationButton pageSlug="build" />
        {onToggleOntologies && (
          <button
            onClick={onToggleOntologies}
            className={cn(
              "hidden sm:flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold border transition-colors",
              showOntologyPanel
                ? "text-neutral-900 border-neutral-300 bg-neutral-100"
                : "text-neutral-600 border-neutral-200 hover:bg-neutral-50"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            Ontologies
          </button>
        )}
        <Link
          href={`/project/${slug}/scenario`}
          className="hidden sm:flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-neutral-600 border border-neutral-200 hover:bg-neutral-50 transition-colors"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Scenarios
        </Link>

        {/* More menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center justify-center w-9 h-9 rounded-xl text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 top-11 z-40 w-48 rounded-2xl border border-neutral-200/60 bg-white py-1.5 shadow-xl">
                <button
                  onClick={() => {
                    onDownload();
                    setShowMenu(false);
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-50 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download JSON
                </button>
                <button
                  onClick={() => {
                    fileRef.current?.click();
                    setShowMenu(false);
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-50 transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  Upload JSON
                </button>
              </div>
            </>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={onFileSelected}
          accept=".json"
        />

      </div>
    </div>
  );
}
