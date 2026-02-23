import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createNDRChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.8;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const clipTransition: Transition = {
    duration: _d,
    ease: _e,
  };

  const fadeVariants: Variants = {
    hidden: { opacity: 0, x: -10 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { delay: _b + 1.0, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    clipVariants,
    clipTransition,
    fadeVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createNDRChartMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const fadeVariants = __defaults.fadeVariants;
