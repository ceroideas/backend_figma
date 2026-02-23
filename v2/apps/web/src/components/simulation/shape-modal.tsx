"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DistributionShape,
  defaultDistShape,
  DISTRIBUTION_NAMES,
} from "@/components/shared/distribution-chart";

/**
 * Distribution shape picker modal.
 * Shows a grid of 12 distribution types. User selects one and clicks "Next"
 * to configure its parameters in the SimulationShapeModal.
 */

// In v2 we use placeholder mini-SVG icons instead of image files
const SHAPES = [
  { name: "Normal", desc: "Bell curve" },
  { name: "Uniforme", desc: "Equal probability" },
  { name: "Exponencial", desc: "Decay curve" },
  { name: "Triangular", desc: "Triangle shape" },
  { name: "Poisson", desc: "Count events" },
  { name: "Binominal", desc: "Success/failure" },
  { name: "Lognormal", desc: "Skewed bell" },
  { name: "Geometric", desc: "First success" },
  { name: "Weibull", desc: "Reliability" },
  { name: "Beta", desc: "Bounded" },
  { name: "Hypergeometric", desc: "Sampling" },
  { name: "Custom", desc: "User defined" },
];

/**
 * Minimal SVG representations of distribution shapes.
 * v2 uses inline SVGs to avoid asset dependencies.
 */
function DistributionIcon({ name }: { name: string }) {
  const color = "#8C64B1";
  const w = 80;
  const h = 50;

  switch (name) {
    case "Normal":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <path
            d="M5,45 Q20,45 30,20 Q40,-5 50,20 Q60,45 75,45"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
        </svg>
      );
    case "Uniforme":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <rect x="15" y="10" width="50" height="30" fill={color} opacity="0.3" stroke={color} strokeWidth="2" />
        </svg>
      );
    case "Exponencial":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <path
            d="M10,5 Q15,10 20,25 Q30,40 50,43 L75,45"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
        </svg>
      );
    case "Triangular":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <polygon points="10,45 40,5 70,45" fill={color} opacity="0.3" stroke={color} strokeWidth="2" />
        </svg>
      );
    case "Poisson":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          {[10, 20, 30, 40, 50, 60, 70].map((x, i) => {
            const heights = [10, 25, 40, 35, 20, 10, 5];
            return <rect key={i} x={x - 4} y={50 - heights[i]} width="8" height={heights[i]} fill={color} opacity="0.6" />;
          })}
        </svg>
      );
    case "Binominal":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          {[10, 20, 30, 40, 50, 60, 70].map((x, i) => {
            const heights = [5, 15, 30, 40, 30, 15, 5];
            return <rect key={i} x={x - 4} y={50 - heights[i]} width="8" height={heights[i]} fill={color} opacity="0.6" />;
          })}
        </svg>
      );
    case "Lognormal":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <path
            d="M5,45 Q15,45 20,15 Q25,5 35,20 Q50,40 75,45"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
        </svg>
      );
    case "Geometric":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          {[10, 22, 34, 46, 58, 70].map((x, i) => {
            const heights = [40, 25, 15, 10, 6, 3];
            return <rect key={i} x={x - 4} y={50 - heights[i]} width="10" height={heights[i]} fill={color} opacity="0.6" />;
          })}
        </svg>
      );
    case "Weibull":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <path
            d="M5,45 Q20,45 30,10 Q40,5 50,25 Q60,40 75,45"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
        </svg>
      );
    case "Beta":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <path
            d="M10,45 Q25,5 40,15 Q55,5 70,45"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
        </svg>
      );
    case "Hypergeometric":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          {[10, 22, 34, 46, 58, 70].map((x, i) => {
            const heights = [8, 20, 35, 30, 12, 3];
            return <rect key={i} x={x - 4} y={50 - heights[i]} width="10" height={heights[i]} fill={color} opacity="0.6" />;
          })}
        </svg>
      );
    case "Custom":
      return (
        <svg width={w} height={h} viewBox="0 0 80 50">
          <text x="40" y="30" textAnchor="middle" fill={color} fontSize="20" fontWeight="bold">
            ?
          </text>
        </svg>
      );
    default:
      return null;
  }
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Current selected shape name */
  currentShapeName?: string;
  /** Called when user clicks "Next" with selected shape */
  onSelectShape: (shapeName: string) => void;
  /** Called when user clicks "Prev" */
  onBack: () => void;
}

export function ShapeModal({
  open,
  onOpenChange,
  currentShapeName,
  onSelectShape,
  onBack,
}: Props) {
  const [clickedElement, setClickedElement] = useState(0);

  useEffect(() => {
    if (open && currentShapeName) {
      const index = SHAPES.findIndex((shape) => shape.name === currentShapeName);
      if (index >= 0) {
        setClickedElement(index);
      }
    }
  }, [open, currentShapeName]);

  /**
   * Sets route = 'next', creates default formShape with selected name,
   * stores in localStorage, closes modal.
   */
  function handleNext() {
    const selectedShape = SHAPES[clickedElement];
    if (!selectedShape) return;

    onSelectShape(selectedShape.name);
    onOpenChange(false);
  }

  /**
   */
  function handlePrev() {
    onBack();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Distribution shape</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground font-normal">
            Select a distribution gallery
          </p>

          <div className="grid grid-cols-4 gap-3">
            {SHAPES.map((shape, i) => (
              <div
                key={shape.name}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md",
                  clickedElement === i
                    ? "border-[#8C64B1] bg-purple-50 shadow-md"
                    : "border-gray-200 bg-white hover:border-gray-300"
                )}
                onClick={() => setClickedElement(i)}
              >
                <DistributionIcon name={shape.name} />
                <p className="text-xs font-medium mt-2 text-center">
                  {shape.name}
                </p>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <div className="flex justify-between w-full gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handlePrev}
            >
              Prev
            </Button>

            <Button
              type="button"
              className="flex-1 bg-[#000f55] text-white hover:bg-[#000f55]/90"
              onClick={handleNext}
            >
              Next
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
