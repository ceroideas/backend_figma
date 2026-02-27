"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { exportEvidencePack, type EvidencePackOptions } from "@/lib/export-evidence-pack";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface EvidencePackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: Omit<EvidencePackOptions, "includeSections">;
}

const SECTION_LABELS: Record<string, string> = {
  configuration: "Run Configuration",
  assumptions: "Model Assumptions",
  results: "Results & Statistics",
  sensitivity: "Sensitivity Analysis",
  correlation: "Correlation Analysis",
  changelog: "Change Log",
};

export function EvidencePackDialog({ open, onOpenChange, options }: EvidencePackDialogProps) {
  const [sections, setSections] = useState<Record<string, boolean>>({
    configuration: true,
    assumptions: true,
    results: true,
    sensitivity: true,
    correlation: true,
    changelog: true,
  });
  const [isExporting, setIsExporting] = useState(false);

  const toggle = (key: string) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportEvidencePack({
        ...options,
        includeSections: sections,
      });
      toast.success("Evidence pack exported");
      onOpenChange(false);
    } catch (err) {
      toast.error("Export failed");
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Export Evidence Pack
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-neutral-500">
          Select which sections to include in the PDF export.
        </p>

        <div className="space-y-2">
          {Object.entries(SECTION_LABELS).map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer py-1">
              <input
                type="checkbox"
                checked={sections[key]}
                onChange={() => toggle(key)}
                className="rounded"
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleExport}
            disabled={isExporting || !Object.values(sections).some(Boolean)}
          >
            {isExporting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Exporting...
              </span>
            ) : (
              "Export PDF"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
