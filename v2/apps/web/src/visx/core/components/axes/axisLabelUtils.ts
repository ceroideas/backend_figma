import getStringWidth from '@visx/text/lib/util/getStringWidth';
import { axisDefaults } from './axisDefaults';

export interface FontStyle {
  fontSize: number;
  fontFamily: string;
  fontWeight?: number | string;
}

/**
 * Measure the pixel width of a string using SVG-based measurement.
 * Falls back to a character-ratio estimate during SSR.
 */
export function measureLabel(text: string, font: FontStyle): number {
  const style = { fontSize: `${font.fontSize}px`, fontFamily: font.fontFamily };
  const width = getStringWidth(text, style);
  if (width != null) return width;
  // SSR fallback
  return text.length * font.fontSize * axisDefaults.ssrCharWidthRatio;
}

export interface TruncateResult {
  text: string;
  isTruncated: boolean;
}

/**
 * Binary-search for the longest prefix that fits within maxWidthPx.
 * Appends Unicode ellipsis when truncated.
 */
export function truncateLabel(
  text: string,
  maxWidthPx: number,
  font: FontStyle,
): TruncateResult {
  if (maxWidthPx <= 0) return { text: '\u2026', isTruncated: true };

  const fullWidth = measureLabel(text, font);
  if (fullWidth <= maxWidthPx) return { text, isTruncated: false };

  // Binary search for max fitting length
  let lo = 0;
  let hi = text.length;
  const ellipsis = '\u2026';

  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = text.slice(0, mid) + ellipsis;
    const w = measureLabel(candidate, font);
    if (w <= maxWidthPx) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }

  if (lo === 0) return { text: ellipsis, isTruncated: true };
  return { text: text.slice(0, lo) + ellipsis, isTruncated: true };
}

/**
 * Compute the maximum pixel width available per tick on a bottom axis.
 */
export function computeMaxLabelWidth(
  innerWidth: number,
  numTicks: number,
): number {
  if (numTicks <= 0) return innerWidth;
  return Math.max(0, (innerWidth / numTicks) - axisDefaults.labelGapPx);
}

/**
 * Compute the maximum pixel width available for left/right axis labels.
 * This is just the margin minus some padding for the tick mark gap.
 */
export function computeMaxLeftLabelWidth(marginLeft: number): number {
  // Reserve 12px for tick offset (dx) and padding
  return Math.max(0, marginLeft - 12);
}

/**
 * Estimate the ideal margin needed to fit all labels without truncation.
 * Useful for charts that want to dynamically size margins.
 */
export function estimateAxisMargin(
  labels: string[],
  font: FontStyle,
  padding = 12,
): number {
  if (labels.length === 0) return padding;
  const maxWidth = Math.max(...labels.map((l) => measureLabel(l, font)));
  return Math.ceil(maxWidth + padding);
}
