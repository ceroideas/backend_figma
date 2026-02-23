import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createConnectedScatterPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 2;
  const _s = params?.stagger ?? 0.3;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
    },
  };

  const pathTransition: Transition = {
    pathLength: {
      duration: _d,
      ease: _e,
    },
    opacity: {
      duration: _d,
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 2.0 + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const arrowVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 2.0 + i * _s,
        duration: _d,
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 2.0 + i * _s + 0.15,
        duration: _d,
      },
    }),
  };

  return {
    pathVariants,
    pathTransition,
    dotVariants,
    arrowVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createConnectedScatterPlotMotion();
export const pathVariants = __defaults.pathVariants;
export const pathTransition = __defaults.pathTransition;
export const dotVariants = __defaults.dotVariants;
export const arrowVariants = __defaults.arrowVariants;
export const labelVariants = __defaults.labelVariants;
