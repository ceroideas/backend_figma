import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDotStripChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.35;
  const _s = params?.stagger ?? 0.02;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 0.7,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const meanVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 0.8 + i * 0.15, duration: _d, ease: _e },
    }),
  };

  return {
    dotVariants,
    meanVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDotStripChartMotion();
export const dotVariants = __defaults.dotVariants;
export const meanVariants = __defaults.meanVariants;
