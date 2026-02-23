import type { Variants, Transition } from 'framer-motion';
import type { Easing } from 'motion-utils';

/** Common motion override params accepted by all factories */
export interface MotionParams {
  duration?: number;
  stagger?: number;
  ease?: Easing;
  delay?: number;
  [key: string]: unknown;
}

// ─── STAGGER SCALE ──────────────────────────────────────────────────────────
// Used by: BarChart, StackedBarChart, GroupedBarChart, HorizontalBarChart,
//          WaterfallChart, Histogram, Treemap, BoxPlotChart, BulletChart,
//          FunnelChart, PyramidChart, GanttChart, Marimekko, etc. (65+ charts)

export interface StaggerScaleParams extends MotionParams {
  prop?: 'scaleY' | 'scaleX' | 'scale';
  origin?: string;
  fromValue?: number;
}

export function createStaggerScale(params?: StaggerScaleParams): Variants {
  const {
    prop = 'scaleY',
    origin = 'bottom',
    duration = 0.5,
    stagger = 0.06,
    ease = [0.25, 0.1, 0.25, 1] as const,
    delay = 0,
    fromValue = 0,
  } = params ?? {};
  return {
    hidden: { [prop]: fromValue, transformOrigin: origin },
    visible: ((i: number) => ({
      [prop]: 1,
      transformOrigin: origin,
      transition: { delay: delay + i * stagger, duration, ease },
    })) as unknown as Variants['visible'],
  };
}

// ─── CLIP REVEAL ────────────────────────────────────────────────────────────
// Used by: AreaChart, StackedAreaChart, StreamGraph, BrushChart, FanChart

export interface ClipRevealParams extends MotionParams {
  direction?: 'horizontal' | 'vertical';
}

export function createClipReveal(params?: ClipRevealParams): {
  clipVariants: Variants;
  clipTransition: Transition;
} {
  const {
    direction = 'horizontal',
    duration = 1.8,
    ease = [0.25, 0.1, 0.25, 1] as const,
    delay = 0,
  } = params ?? {};
  const prop = direction === 'horizontal' ? 'width' : 'height';
  return {
    clipVariants: {
      hidden: { [prop]: 0 },
      visible: { [prop]: '100%' },
    },
    clipTransition: { duration, ease, delay },
  };
}

// ─── PATH DRAW ──────────────────────────────────────────────────────────────
// Used by: LineChart, SlopeChart, BumpChart, RadarChart, ConnectedScatterPlot,
//          RadialLineChart, StepLineChart, ParallelCoordinates

export interface PathDrawParams extends MotionParams {
  seriesStagger?: number;
}

export function createPathDraw(params?: PathDrawParams): {
  pathVariants: Variants;
  pathTransition: (seriesIndex: number) => Transition;
} {
  const {
    duration = 2,
    ease = [0.25, 0.1, 0.25, 1] as const,
    delay = 0,
    seriesStagger = 0.15,
  } = params ?? {};
  return {
    pathVariants: {
      hidden: { pathLength: 0, opacity: 0 },
      visible: { pathLength: 1, opacity: 1 },
    },
    pathTransition: (seriesIndex: number) => ({
      pathLength: {
        duration,
        ease,
        delay: delay + seriesIndex * seriesStagger,
      },
      opacity: {
        duration: 0.2,
        delay: delay + seriesIndex * seriesStagger,
      },
    }),
  };
}

// ─── DOT SCATTER ────────────────────────────────────────────────────────────
// Used by: ScatterPlot, BubbleChart, BeeswarmPlot, DotPlot, StripPlot,
//          ConnectedScatterPlot dots, LineChart dots, AreaChart dots

export interface DotScatterParams extends MotionParams {
  jitter?: boolean;
  jitterFrequency?: number;
  jitterAmplitude?: number;
}

export function createDotScatter(params?: DotScatterParams): Variants {
  const {
    duration = 0.45,
    stagger = 0.04,
    ease = [0.34, 1.56, 0.64, 1] as const,
    delay = 0,
    jitter = false,
    jitterFrequency = 1.7,
    jitterAmplitude = 0.03,
  } = params ?? {};
  return {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: delay + i * stagger + (jitter ? Math.sin(i * jitterFrequency) * jitterAmplitude : 0),
        duration,
        ease,
      },
    }),
  };
}

// ─── CELL FADE ──────────────────────────────────────────────────────────────
// Used by: Heatmap, CalendarHeatmap, CorrelationMatrix, ConfusionMatrix,
//          WaffleChart, DotMatrixChart

export function createCellFade(params?: MotionParams): Variants {
  const {
    duration = 0.4,
    stagger = 0.02,
    ease = [0.25, 0.1, 0.25, 1] as const,
    delay = 0,
  } = params ?? {};
  return {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: delay + i * stagger,
        duration,
        ease,
      },
    }),
  };
}

// ─── COMPOUND SCALE ─────────────────────────────────────────────────────────
// Used by: DonutChart, PieChart, SunburstChart, PackChart, SemiCircleChart,
//          PolarAreaChart, GaugeChart, NestedDonutChart

export interface CompoundScaleParams extends MotionParams {
  fromScale?: number;
}

export function createCompoundScale(params?: CompoundScaleParams): Variants {
  const {
    duration = 0.5,
    stagger = 0.08,
    ease = [0.25, 0.1, 0.25, 1] as const,
    delay = 0,
    fromScale = 0.8,
  } = params ?? {};
  return {
    hidden: { opacity: 0, scale: fromScale },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: delay + i * stagger,
        duration,
        ease,
      },
    }),
  };
}

// ─── CENTER TEXT ─────────────────────────────────────────────────────────────

export function createCenterText(params?: MotionParams & { fromScale?: number }): Variants {
  const {
    duration = 0.5,
    ease = 'easeOut' as const,
    delay = 0.4,
    fromScale = 0.6,
  } = params ?? {};
  return {
    hidden: { opacity: 0, scale: fromScale },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { delay, duration, ease },
    },
  };
}

// ─── DOT VARIANTS (for secondary dot elements) ─────────────────────────────

export function createSecondaryDots(params?: MotionParams): Variants {
  const {
    duration = 0.3,
    stagger = 0.06,
    ease = 'easeOut' as const,
    delay = 1.4,
  } = params ?? {};
  return {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: delay + i * stagger, duration, ease },
    }),
  };
}

// ─── BAND VARIANTS (for confidence/fan bands) ──────────────────────────────

export function createBandFade(params?: MotionParams): Variants {
  const {
    duration = 0.6,
    stagger = 0.15,
    ease = 'easeOut' as const,
    delay = 1.2,
  } = params ?? {};
  return {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: delay + i * stagger,
        duration,
        ease,
      },
    }),
  };
}
