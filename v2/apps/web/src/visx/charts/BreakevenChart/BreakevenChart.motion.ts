import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBreakevenChartMotion(params?: MotionParams) {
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

  const zoneVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 1.5, duration: _d, ease: 'easeOut' },
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 1.6, duration: _d, ease: _e },
    },
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 1.8, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    clipVariants,
    clipTransition,
    zoneVariants,
    dotVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBreakevenChartMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const zoneVariants = __defaults.zoneVariants;
export const dotVariants = __defaults.dotVariants;
export const labelVariants = __defaults.labelVariants;
