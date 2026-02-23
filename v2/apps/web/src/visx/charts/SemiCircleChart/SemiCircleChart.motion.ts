import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSemiCircleChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const arcVariants: Variants = {
    hidden: { opacity: 0, pathLength: 0 },
    visible: {
      opacity: 1,
      pathLength: 1,
      transition: {
        duration: _d,
        ease: _e,
      },
    },
  };

  const centerTextVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: 0.6, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    arcVariants,
    centerTextVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSemiCircleChartMotion();
export const arcVariants = __defaults.arcVariants;
export const centerTextVariants = __defaults.centerTextVariants;
