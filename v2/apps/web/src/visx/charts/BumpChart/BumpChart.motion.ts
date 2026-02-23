import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBumpChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 2;
  const _s = params?.stagger ?? 0.03;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
    },
  };

  const pathTransition = (teamIndex: number): Transition => ({
    pathLength: {
      duration: _d,
      ease: _e,
      delay: _b + teamIndex * _s,
    },
    opacity: {
      duration: _d,
      delay: _b + teamIndex * _s,
    },
  });

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 1.5 + i * _s,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    pathVariants,
    pathTransition,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBumpChartMotion();
export const pathVariants = __defaults.pathVariants;
export const pathTransition = __defaults.pathTransition;
export const dotVariants = __defaults.dotVariants;
