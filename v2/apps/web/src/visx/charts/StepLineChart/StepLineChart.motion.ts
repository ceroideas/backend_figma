import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createStepLineChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.8;
  const _s = params?.stagger ?? 0.05;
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

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 1.2 + i * 0.05, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    clipVariants,
    clipTransition,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createStepLineChartMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const dotVariants = __defaults.dotVariants;
