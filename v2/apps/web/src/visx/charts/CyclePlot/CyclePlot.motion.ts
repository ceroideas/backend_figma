import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCyclePlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.03;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const yearLineClipTransitions: Transition[] = [
    { duration: _d, ease: _e, delay: _b + 0.4 },
    { duration: _d, ease: _e, delay: _b + 0.9 },
    { duration: _d, ease: _e, delay: _b + 1.4 },
  ];

  const legendVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 2.0, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    barVariants,
    yearLineClipTransitions,
    legendVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createCyclePlotMotion();
export const barVariants = __defaults.barVariants;
export const yearLineClipTransitions = __defaults.yearLineClipTransitions;
export const legendVariants = __defaults.legendVariants;
