import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createGreeksHeatmapChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.3;
  const _s = params?.stagger ?? 0.015;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const cellVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const legendVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 1.0, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    cellVariants,
    legendVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createGreeksHeatmapChartMotion();
export const cellVariants = __defaults.cellVariants;
export const legendVariants = __defaults.legendVariants;
