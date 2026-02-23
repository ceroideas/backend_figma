import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSmallMultiplesMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const cellVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
    },
  };

  const pathTransition = (cellIndex: number): Transition => ({
    pathLength: {
      duration: _d,
      ease: _e,
      delay: _b + cellIndex * _s + 0.3,
    },
    opacity: {
      duration: _d,
      delay: _b + cellIndex * _s + 0.3,
    },
  });

  const areaVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (cellIndex: number) => ({
      opacity: 1,
      transition: {
        duration: _d,
        ease: 'easeOut',
        delay: _b + cellIndex * _s + 0.6,
      },
    }),
  };

  return {
    cellVariants,
    pathVariants,
    pathTransition,
    areaVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSmallMultiplesMotion();
export const cellVariants = __defaults.cellVariants;
export const pathVariants = __defaults.pathVariants;
export const pathTransition = __defaults.pathTransition;
export const areaVariants = __defaults.areaVariants;
