"use client";

/**
 * Shared distribution shapes metadata and SVG icon components.
 * Used by both ShapeModal (simulation config) and DistributionGuideModal (education).
 */

export const SHAPES = [
  { name: "Normal", desc: "Symmetric bell-shaped curve centered on the mean" },
  { name: "Uniforme", desc: "Equal probability across all values in range" },
  { name: "Exponencial", desc: "Models time between events in a process" },
  { name: "Triangular", desc: "Defined by min, mode, and max values" },
  { name: "Poisson", desc: "Count of events in a fixed time interval" },
  { name: "Binominal", desc: "Number of successes in fixed trials" },
  { name: "Lognormal", desc: "Right-skewed; log of values is normal" },
  { name: "Geometric", desc: "Trials until first success occurs" },
  { name: "Weibull", desc: "Flexible shape for reliability analysis" },
  { name: "Beta", desc: "Bounded between 0 and 1, very flexible" },
  { name: "Hypergeometric", desc: "Sampling without replacement" },
  { name: "Custom", desc: "Define your own distribution shape" },
] as const;

export type ShapeEntry = (typeof SHAPES)[number];

/**
 * Larger SVG miniatures with gradient fills for visual depth.
 */
export function DistributionIcon({ name, selected }: { name: string; selected?: boolean }) {
  const color = "#14b8a6";
  const w = 140;
  const h = 80;
  const gradId = `grad-${name.replace(/\s/g, "")}`;

  switch (name) {
    case "Normal":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M8,72 Q30,72 50,30 Q70,-10 90,30 Q110,72 132,72"
            fill={`url(#${gradId})`}
            stroke={color}
            strokeWidth="2.5"
          />
        </svg>
      );
    case "Uniforme":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <rect x="25" y="15" width="90" height="48" fill={`url(#${gradId})`} stroke={color} strokeWidth="2.5" rx="2" />
        </svg>
      );
    case "Exponencial":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M15,8 Q25,16 35,40 Q50,64 85,70 L130,72 L130,72 L15,72 Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M15,8 Q25,16 35,40 Q50,64 85,70 L130,72"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
          />
        </svg>
      );
    case "Triangular":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <polygon points="15,72 70,8 125,72" fill={`url(#${gradId})`} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "Poisson":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[16, 32, 48, 64, 80, 96, 112, 128].map((x, i) => {
            const heights = [12, 30, 54, 62, 48, 28, 14, 6];
            return <rect key={i} x={x - 6} y={72 - heights[i]} width="12" height={heights[i]} fill={`url(#${gradId})`} stroke={color} strokeWidth="1.5" rx="2" />;
          })}
        </svg>
      );
    case "Binominal":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[16, 32, 48, 64, 80, 96, 112, 128].map((x, i) => {
            const heights = [6, 18, 40, 62, 62, 40, 18, 6];
            return <rect key={i} x={x - 6} y={72 - heights[i]} width="12" height={heights[i]} fill={`url(#${gradId})`} stroke={color} strokeWidth="1.5" rx="2" />;
          })}
        </svg>
      );
    case "Lognormal":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M8,72 Q22,72 32,20 Q40,6 55,30 Q85,65 132,72 L132,72 L8,72 Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M8,72 Q22,72 32,20 Q40,6 55,30 Q85,65 132,72"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
          />
        </svg>
      );
    case "Geometric":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[16, 36, 56, 76, 96, 116].map((x, i) => {
            const heights = [62, 40, 24, 14, 8, 4];
            return <rect key={i} x={x - 8} y={72 - heights[i]} width="16" height={heights[i]} fill={`url(#${gradId})`} stroke={color} strokeWidth="1.5" rx="2" />;
          })}
        </svg>
      );
    case "Weibull":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M8,72 Q30,72 50,14 Q65,6 80,36 Q105,64 132,72 L132,72 L8,72 Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M8,72 Q30,72 50,14 Q65,6 80,36 Q105,64 132,72"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
          />
        </svg>
      );
    case "Beta":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M15,72 Q40,6 70,22 Q100,6 125,72 L125,72 L15,72 Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M15,72 Q40,6 70,22 Q100,6 125,72"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
          />
        </svg>
      );
    case "Hypergeometric":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.20" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[16, 36, 56, 76, 96, 116].map((x, i) => {
            const heights = [10, 30, 54, 46, 18, 4];
            return <rect key={i} x={x - 8} y={72 - heights[i]} width="16" height={heights[i]} fill={`url(#${gradId})`} stroke={color} strokeWidth="1.5" rx="2" />;
          })}
        </svg>
      );
    case "Custom":
      return (
        <svg width={w} height={h} viewBox="0 0 140 80">
          <text x="70" y="48" textAnchor="middle" fill={color} fontSize="32" fontWeight="bold">
            ?
          </text>
        </svg>
      );
    default:
      return null;
  }
}
