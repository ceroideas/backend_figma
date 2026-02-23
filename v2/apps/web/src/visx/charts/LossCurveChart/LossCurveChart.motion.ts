import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createLossCurveMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _b = params?.delay ?? 0;

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const clipTransition = (seriesIdx: number): Transition => ({
    delay: _b + seriesIdx * 0.15,
    duration: _d,
    ease: [0.25, 0.1, 0.25, 1] as any,
  });

  const gapVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + _d * 0.7, duration: 0.5 },
    },
  };

  return { clipVariants, clipTransition, gapVariants };
}

const __defaults = createLossCurveMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const gapVariants = __defaults.gapVariants;
