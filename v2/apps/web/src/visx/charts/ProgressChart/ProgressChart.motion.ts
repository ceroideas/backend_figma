import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createProgressChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.8;
  const _s = params?.stagger ?? 0.15;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const arcVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          delay: _b + i * _s,
          duration: _d,
          ease: _e,
        },
        opacity: {
          delay: _b + i * _s,
          duration: _d,
          ease: 'easeOut',
        },
      },
    }),
  };

  const centerTextVariants: Variants = {
    hidden: { opacity: 0, scale: 0.7 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { delay: 0.6, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    arcVariants,
    centerTextVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createProgressChartMotion();
export const arcVariants = __defaults.arcVariants;
export const centerTextVariants = __defaults.centerTextVariants;
