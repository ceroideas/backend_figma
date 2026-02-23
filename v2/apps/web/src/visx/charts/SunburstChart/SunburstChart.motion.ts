import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSunburstChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const ringVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (depth: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + depth * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const centerTextVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        delay: 0.8,
        duration: _d,
        ease: _e,
      },
    },
  };

  return {
    ringVariants,
    centerTextVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSunburstChartMotion();
export const ringVariants = __defaults.ringVariants;
export const centerTextVariants = __defaults.centerTextVariants;
