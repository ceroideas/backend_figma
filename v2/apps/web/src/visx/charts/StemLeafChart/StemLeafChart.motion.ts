import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createStemLeafChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const rowVariants: Variants = {
    hidden: { opacity: 0, x: -10 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const leafVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (delay: number) => ({
      opacity: 1,
      transition: { delay, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    rowVariants,
    leafVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createStemLeafChartMotion();
export const rowVariants = __defaults.rowVariants;
export const leafVariants = __defaults.leafVariants;
