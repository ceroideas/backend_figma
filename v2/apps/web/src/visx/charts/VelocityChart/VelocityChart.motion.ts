import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createVelocityMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.05;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const lineClipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const lineClipTransition: Transition = {
    duration: 1.5,
    ease: _e,
    delay: _b + 0.8,
  };

  return {
    barVariants,
    lineClipVariants,
    lineClipTransition,
  };
}

const __defaults = createVelocityMotion();
export const barVariants = __defaults.barVariants;
export const lineClipVariants = __defaults.lineClipVariants;
export const lineClipTransition = __defaults.lineClipTransition;
