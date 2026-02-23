import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSparklineGridMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
    },
  };

  const pathTransition = (index: number): Transition => ({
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

  const areaVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (index: number) => ({
      opacity: 1,
      transition: {
        duration: _d,
        ease: 'easeOut',
        delay: _b + index * _s + 0.5,
      },
    }),
  };

  return {
    pathVariants,
    pathTransition,
    areaVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSparklineGridMotion();
export const pathVariants = __defaults.pathVariants;
export const pathTransition = __defaults.pathTransition;
export const areaVariants = __defaults.areaVariants;
