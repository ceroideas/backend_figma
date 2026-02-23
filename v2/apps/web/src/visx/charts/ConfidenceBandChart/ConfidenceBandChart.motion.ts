import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createConfidenceBandMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.02;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const clipTransition: Transition = {
    duration: params?.duration ?? 1.5,
    ease: _e,
  };

  const bandVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + 0.3 + i * 0.15, duration: 0.8, ease: 'easeOut' },
    }),
  };

  return { dotVariants, clipTransition, bandVariants };
}

const __defaults = createConfidenceBandMotion();
export const dotVariants = __defaults.dotVariants;
export const clipTransition = __defaults.clipTransition;
export const bandVariants = __defaults.bandVariants;
