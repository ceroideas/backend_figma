import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createMagicNumberChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const lineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
    },
  };

  const lineTransition: Transition = {
    pathLength: {
      duration: _d,
      ease: _e,
      delay: _b + 0.5,
    },
    opacity: {
      duration: _d,
      delay: _b + 0.5,
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 1.8 + i * 0.05,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  const annotationVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { delay: _b + 2.2, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    barVariants,
    lineVariants,
    lineTransition,
    dotVariants,
    annotationVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createMagicNumberChartMotion();
export const barVariants = __defaults.barVariants;
export const lineVariants = __defaults.lineVariants;
export const lineTransition = __defaults.lineTransition;
export const dotVariants = __defaults.dotVariants;
export const annotationVariants = __defaults.annotationVariants;
