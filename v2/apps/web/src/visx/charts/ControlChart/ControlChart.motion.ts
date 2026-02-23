import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createControlChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.6;
  const _s = params?.stagger ?? 0.04;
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

  const limitLineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 1.4, duration: _d, ease: 'easeOut' },
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 1.0 + i * 0.04, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    clipVariants,
    clipTransition,
    limitLineVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createControlChartMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const limitLineVariants = __defaults.limitLineVariants;
export const dotVariants = __defaults.dotVariants;
