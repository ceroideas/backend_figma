import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createVarianceAnalysisChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.07;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'left',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + 0.3 + i * 0.07, duration: _d, ease: 'easeOut' },
    }),
  };

  const legendVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 0.5, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    barVariants,
    labelVariants,
    legendVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createVarianceAnalysisChartMotion();
export const barVariants = __defaults.barVariants;
export const labelVariants = __defaults.labelVariants;
export const legendVariants = __defaults.legendVariants;
