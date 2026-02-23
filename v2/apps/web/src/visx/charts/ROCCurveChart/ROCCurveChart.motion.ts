import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createROCCurveChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 2.0;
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

  const aucTextVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { delay: _b + 1.8, duration: _d, ease: 'easeOut' },
    },
  };

  const diagonalVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 0.3, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    clipVariants,
    clipTransition,
    aucTextVariants,
    diagonalVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createROCCurveChartMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const aucTextVariants = __defaults.aucTextVariants;
export const diagonalVariants = __defaults.diagonalVariants;
