import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSlopeChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _s = params?.stagger ?? 0.05;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const lineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
    },
  };

  const lineTransition = (index: number): Transition => ({
    pathLength: {
      duration: _d,
      ease: _e,
      delay: _b + index * _s,
    },
    opacity: {
      duration: _d,
      delay: _b + index * _s,
    },
  });

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 1.0 + i * _s,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    lineVariants,
    lineTransition,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSlopeChartMotion();
export const lineVariants = __defaults.lineVariants;
export const lineTransition = __defaults.lineTransition;
export const dotVariants = __defaults.dotVariants;
