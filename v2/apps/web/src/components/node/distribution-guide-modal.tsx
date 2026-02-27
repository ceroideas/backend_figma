"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { SHAPES, DistributionIcon } from "@/components/shared/distribution-icons";
import { MarkdownRenderer } from "@/components/education/markdown-renderer";
import { distributionsEducation } from "@/content/education/distributions";

/**
 * Name mapping: UI distribution names → education content heading names.
 * The education markdown uses English names while the UI uses Spanish-ised variants.
 */
const NAME_TO_EDUCATION: Record<string, string> = {
  Normal: "Normal (Gaussian)",
  Uniforme: "Uniform",
  Exponencial: "Exponential",
  Triangular: "Triangular",
  Poisson: "Poisson",
  Binominal: "Binomial",
  Lognormal: "Lognormal",
  Geometric: "Geometric",
  Weibull: "Weibull",
  Beta: "Beta",
  Hypergeometric: "Hypergeometric",
  Custom: "Custom",
};

/**
 * Extract the markdown content for a single distribution from the education sections.
 * Looks through continuous + discrete sections for a matching ### heading.
 */
function getDistributionContent(uiName: string): string {
  const educationName = NAME_TO_EDUCATION[uiName] ?? uiName;

  if (uiName === "Custom") {
    return `### Custom Distribution\n\nDefine your own probability distribution by specifying custom values. Use this when none of the standard distributions fit your data or when you have empirical data you want to replicate exactly.`;
  }

  // Search through continuous and discrete sections
  for (const section of distributionsEducation.sections) {
    if (section.id !== "continuous" && section.id !== "discrete") continue;

    const content = section.content;
    // Find the ### heading that matches
    const headingPattern = new RegExp(
      `### ${educationName.replace(/[()]/g, "\\$&")}\\n([\\s\\S]*?)(?=###|$)`
    );
    const match = content.match(headingPattern);
    if (match) {
      return `### ${educationName}\n${match[1].trim()}`;
    }
  }

  return `### ${educationName}\n\nNo detailed information available for this distribution.`;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentDistName: string;
  onSelectDistribution?: (name: string) => void;
}

export function DistributionGuideModal({
  open,
  onOpenChange,
  currentDistName,
  onSelectDistribution,
}: Props) {
  const [selectedDist, setSelectedDist] = useState<string | null>(null);

  const educationContent = useMemo(() => {
    if (!selectedDist) return "";
    return getDistributionContent(selectedDist);
  }, [selectedDist]);

  function handleBack() {
    setSelectedDist(null);
  }

  function handleUseDist() {
    if (selectedDist && onSelectDistribution) {
      onSelectDistribution(selectedDist);
    }
    setSelectedDist(null);
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) setSelectedDist(null);
        onOpenChange(v);
      }}
    >
      <DialogContent
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
        onClose={() => {
          setSelectedDist(null);
          onOpenChange(false);
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {selectedDist ? (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
                <span className="text-lg font-bold text-neutral-900">{selectedDist}</span>
              </button>
            ) : (
              "Distribution Guide"
            )}
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {selectedDist === null ? (
            /* ── Gallery view ── */
            <motion.div
              key="gallery"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-[15px] text-neutral-500 font-normal mb-4">
                Tap any distribution to learn more about it.
              </p>

              <motion.div
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
                variants={staggerContainer(0.03)}
                initial="hidden"
                animate="visible"
              >
                {SHAPES.map((shape) => {
                  const isActive = shape.name === currentDistName;
                  return (
                    <motion.div
                      key={shape.name}
                      variants={staggerItem}
                      className={cn(
                        "relative flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer transition-all",
                        isActive
                          ? "border-teal-500 bg-teal-50/40 shadow-md ring-1 ring-teal-500/20"
                          : "border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm"
                      )}
                      onClick={() => setSelectedDist(shape.name)}
                    >
                      {isActive && (
                        <span className="absolute top-2 right-2 text-[10px] font-semibold text-teal-600 bg-teal-100 px-1.5 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                      <DistributionIcon name={shape.name} />
                      <p className="text-sm font-semibold mt-2 text-center text-neutral-900">
                        {shape.name}
                      </p>
                      <p className="text-[11px] text-neutral-500 text-center leading-tight mt-0.5">
                        {shape.desc}
                      </p>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.div>
          ) : (
            /* ── Detail view ── */
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex justify-center py-2">
                <DistributionIcon name={selectedDist} />
              </div>

              <div className="bg-neutral-50 rounded-xl p-5 border border-neutral-200/60">
                <MarkdownRenderer content={educationContent} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {selectedDist !== null && (
          <DialogFooter>
            <div className="flex justify-between w-full gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={handleBack}
              >
                Back to gallery
              </Button>
              {onSelectDistribution && (
                <Button
                  type="button"
                  className="flex-1 bg-neutral-900 text-white hover:bg-neutral-800"
                  onClick={handleUseDist}
                >
                  Use this distribution
                </Button>
              )}
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
