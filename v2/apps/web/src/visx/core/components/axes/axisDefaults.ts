/** Default thresholds for smart axis label handling */
export const axisDefaults = {
  /** Minimum pixels per tick label before truncation kicks in */
  minPxPerTick: 40,
  /** Default max character length when no width constraint is available */
  maxLabelLength: 20,
  /** Padding between adjacent tick labels (px) */
  labelGapPx: 4,
  /** SSR fallback: approximate character width as fraction of fontSize */
  ssrCharWidthRatio: 0.6,
  /** Tooltip offset from cursor (px) */
  tooltipOffsetX: 0,
  tooltipOffsetY: -8,

  // ── Tooltip animation timing ──
  /** Delay before tooltip appears on first hover (ms) — prevents accidental activation */
  tooltipEnterDelay: 200,
  /** Duration of tooltip fade-in (ms) — ease-out per Emil's guidelines */
  tooltipEnterDuration: 150,
  /** Duration of tooltip fade-out (ms) — exit can be faster than entrance */
  tooltipExitDuration: 100,
  /** How long the "warm" state lasts after a tooltip closes (ms) —
   *  sequential tooltips skip delay while warm */
  tooltipWarmWindow: 300,
} as const;
