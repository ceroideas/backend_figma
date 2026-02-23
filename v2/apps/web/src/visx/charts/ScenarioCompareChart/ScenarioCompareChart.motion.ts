import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createScenarioCompareChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.05;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'bottom',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + 0.3 + i * 0.05, duration: _d, ease: 'easeOut' },
    }),
  };

  const legendVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 0.6, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    barVariants,
    labelVariants,
    legendVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createScenarioCompareChartMotion();
export const barVariants = __defaults.barVariants;
export const labelVariants = __defaults.labelVariants;
export const legendVariants = __defaults.legendVariants;
