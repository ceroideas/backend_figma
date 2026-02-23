import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRetentionCurveMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.6;
  const _s = params?.stagger ?? 0.3;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const clipTransition = (cohortIndex: number): Transition => ({
    duration: _d,
    ease: _e,
    delay: _b + cohortIndex * _s,
  });

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 1.2 + i * 0.03, duration: 0.3, ease: 'easeOut' },
    }),
  };

  return {
    clipVariants,
    clipTransition,
    dotVariants,
  };
}

const __defaults = createRetentionCurveMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const dotVariants = __defaults.dotVariants;
