"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface BuildToolbarProps {
  projectId: number;
  projectName: string;
  onGoBack: () => void;
  onNewTree: () => void;
  onImport: (data: Record<string, unknown>) => void;
  onDownload: () => void;
}

export function BuildToolbar({
  projectId,
  projectName,
  onGoBack,
  onNewTree,
  onImport,
  onDownload,
}: BuildToolbarProps) {
  const [fileJson, setFileJson] = useState<File | null>(null);
  const [fileName, setFileName] = useState("No file selected");

  function onFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (files && files.length > 0) {
      setFileName(files[0].name);
      setFileJson(files[0]);
    } else {
      setFileName("No file selected");
      setFileJson(null);
    }
  }

  function uploadJson() {
    if (!fileJson) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        onImport(data);
      } catch {
        toast.error("Invalid JSON file");
      }
    };
    reader.readAsText(fileJson);
  }

  return (
    <>
      {/* Header area */}
      <div className="flex items-center justify-between h-[80px] px-4 border-b bg-background">
        <div className="flex items-center gap-3">
          <button onClick={onGoBack} className="p-1 hover:bg-accent rounded">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h1 className="text-xl font-bold text-foreground">{projectName}</h1>
        </div>
        <button
          onClick={onNewTree}
          className="flex items-center justify-center w-9 h-9 rounded-full bg-[#000f55] text-white hover:bg-[#000f55]/90"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Download/Upload bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b">
        <div className="flex items-center gap-3">
          <button
            onClick={onDownload}
            className="h-8 px-4 rounded-2xl bg-[#000f55] text-white text-sm font-bold hover:bg-[#000f55]/90"
          >
            Download Project
          </button>
          <div className="flex items-center gap-2">
            <label
              htmlFor="formFile"
              className="cursor-pointer h-8 px-4 rounded-2xl bg-[#000f55] text-white text-sm font-bold flex items-center hover:bg-[#000f55]/90"
            >
              Select File
            </label>
            <input
              id="formFile"
              type="file"
              className="hidden"
              onChange={onFileSelected}
              accept=".json"
            />
            <span className="text-sm text-muted-foreground">{fileName}</span>
          </div>
          <button
            onClick={uploadJson}
            className="h-8 px-4 rounded-2xl bg-[#000f55] text-white text-sm font-bold hover:bg-[#000f55]/90"
          >
            Upload Project
          </button>
        </div>
        <Link href={`/project/${projectId}/scenario`}>
          <button className="h-8 px-4 rounded-2xl bg-[#000f55] text-white text-sm font-bold hover:bg-[#000f55]/90">
            Add new scenario
          </button>
        </Link>
      </div>
    </>
  );
}
