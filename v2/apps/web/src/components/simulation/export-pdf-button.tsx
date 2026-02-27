"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { exportSimulationPdf } from "@/lib/export-pdf";

interface ExportPdfButtonProps {
  projectName: string;
  simulation: {
    name: string | null;
    sceneryName: string | null;
    year: string | null;
    steps: number | null;
    executionTime: number | null;
    chartImage: string | null;
    modelSnapshot: unknown;
  };
  stats: {
    mean: number;
    median: number;
    stdDev: number;
    min: number;
    max: number;
    p5: number;
    p95: number;
  };
  riskMetrics?: {
    skewness: number;
    kurtosis: number;
    var5: number;
    cvar5: number;
  } | null;
  percentiles?: Record<string, number> | null;
}

export function ExportPdfButton({
  projectName,
  simulation,
  stats,
  riskMetrics,
  percentiles,
}: ExportPdfButtonProps) {
  const [loading, setLoading] = useState(false);

  const snap = simulation.modelSnapshot as any;
  const samplingMethod = snap?.sampling?.method ?? snap?.samplingMethod ?? "mc";

  async function handleExport() {
    setLoading(true);
    try {
      await exportSimulationPdf({
        projectName,
        simulationName: simulation.name ?? "Simulation",
        sceneryName: simulation.sceneryName ?? undefined,
        year: simulation.year ?? undefined,
        steps: simulation.steps ?? undefined,
        executionTime: simulation.executionTime ?? undefined,
        samplingMethod,
        stats: {
          ...stats,
          skewness: riskMetrics?.skewness,
          kurtosis: riskMetrics?.kurtosis,
          var5: riskMetrics?.var5,
          cvar5: riskMetrics?.cvar5,
        },
        percentiles: percentiles ?? undefined,
        chartImageDataUrl: simulation.chartImage,
      });
      toast.success("PDF exported");
    } catch (err) {
      toast.error("Failed to export PDF");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={loading}
      className="gap-1.5"
    >
      <FileDown className="h-3.5 w-3.5" />
      {loading ? "Exporting..." : "PDF"}
    </Button>
  );
}
