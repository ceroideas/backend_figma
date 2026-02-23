import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createFiveForcesChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: _d,
          ease: _e,
        },
        opacity: {
          duration: _d,
          ease: 'easeOut',
        },
      },
    },
  };

  const fillVariants: Variants = {
    hidden: { opacity: 0, scale: 0.3 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + 0.6,
        duration: _d,
        ease: _e,
      },
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.8 + i * 0.1,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    pathVariants,
    fillVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createFiveForcesChartMotion();
export const pathVariants = __defaults.pathVariants;
export const fillVariants = __defaults.fillVariants;
export const dotVariants = __defaults.dotVariants;
