import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../../theme/ThemeContext';
import { useChartInView } from '../../motion/InViewContext';

export type TrendType = 'linear' | 'exponential' | 'moving-average' | 'movingAverage' | 'polynomial';

export interface TrendlineProps {
  /** Pre-scaled pixel coordinates */
  data: { x: number; y: number }[];
  type?: TrendType;
  /** Moving average window size */
  window?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  /** Interpolation resolution for exponential curves */
  steps?: number;
  animate?: boolean;
}

const drawVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { pathLength: 1, opacity: 1, transition: { duration: 0.8, ease: 'easeOut' as const } },
};

/** Least-squares linear regression: returns [slope, intercept] */
function linearRegression(pts: { x: number; y: number }[]): [number, number] {
  const n = pts.length;
  if (n < 2) return [0, pts[0]?.y ?? 0];
  let sx = 0, sy = 0, sxy = 0, sx2 = 0;
  for (const p of pts) { sx += p.x; sy += p.y; sxy += p.x * p.y; sx2 += p.x * p.x; }
  const denom = n * sx2 - sx * sx;
  if (denom === 0) return [0, sy / n];
  const m = (n * sxy - sx * sy) / denom;
  const b = (sy - m * sx) / n;
  return [m, b];
}

/** Moving average with given window size */
function movingAverage(pts: { x: number; y: number }[], w: number): { x: number; y: number }[] {
  const sorted = [...pts].sort((a, b) => a.x - b.x);
  const result: { x: number; y: number }[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = Math.max(0, i - Math.floor(w / 2));
    const end = Math.min(sorted.length, start + w);
    let sum = 0;
    for (let j = start; j < end; j++) sum += sorted[j].y;
    result.push({ x: sorted[i].x, y: sum / (end - start) });
  }
  return result;
}

function pointsToPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join('');
}

export function Trendline({
  data,
  type = 'linear',
  window: windowSize = 5,
  stroke,
  strokeWidth = 1.5,
  strokeDasharray = '6 4',
  steps = 60,
  animate = false,
}: TrendlineProps) {
  const { tokens } = useTheme();
  const prefersReduced = useReducedMotion();
  const inView = useChartInView();
  const color = stroke ?? tokens.colors.textMuted;

  if (data.length < 2) return null;

  // Normalize aliases
  const effectiveType = type === 'movingAverage' ? 'moving-average' : type;

  // Unsupported types: graceful no-op
  if (effectiveType === 'polynomial') return null;

  if (effectiveType === 'linear') {
    const [m, b] = linearRegression(data);
    const sorted = [...data].sort((a, bb) => a.x - bb.x);
    const x0 = sorted[0].x;
    const x1 = sorted[sorted.length - 1].x;

    if (animate && !prefersReduced) {
      return (
        <motion.line
          x1={x0} y1={m * x0 + b} x2={x1} y2={m * x1 + b}
          stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray}
          pointerEvents="none"
          variants={drawVariants} initial="hidden" animate={inView ? 'visible' : 'hidden'}
        />
      );
    }
    return (
      <line
        x1={x0} y1={m * x0 + b} x2={x1} y2={m * x1 + b}
        stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray}
        pointerEvents="none"
      />
    );
  }

  if (effectiveType === 'exponential') {
    // ln-transform for positive y values, then least-squares
    const valid = data.filter(p => p.y > 0);
    if (valid.length < 2) return null;
    const lnPts = valid.map(p => ({ x: p.x, y: Math.log(p.y) }));
    const [mLn, bLn] = linearRegression(lnPts);
    const a = Math.exp(bLn);
    const sorted = [...data].sort((aa, bb) => aa.x - bb.x);
    const x0 = sorted[0].x;
    const x1 = sorted[sorted.length - 1].x;
    const step = (x1 - x0) / steps;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const xi = x0 + i * step;
      pts.push({ x: xi, y: a * Math.exp(mLn * xi) });
    }
    const d = pointsToPath(pts);

    if (animate && !prefersReduced) {
      return (
        <motion.path
          d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray}
          pointerEvents="none"
          variants={drawVariants} initial="hidden" animate={inView ? 'visible' : 'hidden'}
        />
      );
    }
    return <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray} pointerEvents="none" />;
  }

  // moving-average
  const maPts = movingAverage(data, windowSize);
  const d = pointsToPath(maPts);

  if (animate && !prefersReduced) {
    return (
      <motion.path
        d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray}
        pointerEvents="none"
        variants={drawVariants} initial="hidden" animate={inView ? 'visible' : 'hidden'}
      />
    );
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray} pointerEvents="none" />;
}
