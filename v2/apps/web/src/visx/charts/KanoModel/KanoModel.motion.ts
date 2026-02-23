import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createKanoModelMotion(params?: MotionParams) {
  const _d = params?.duration ?? 2;
  const _s = params?.stagger ?? 0.4;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
    },
  };

  const pathTransition = (curveIndex: number): Transition => ({
    pathLength: {
      duration: _d,
      ease: _e,
      delay: _b + curveIndex * _s,
    },
    opacity: {
      duration: _d,
      delay: _b + curveIndex * _s,
    },
  });

  const crosshairVariants: Variants = {
    hidden: { scaleX: 0, scaleY: 0, opacity: 0 },
    visible: {
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      transition: {
        duration: _d,
        ease: _e,
      },
    },
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 1.6 + i * 0.4,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    pathVariants,
    pathTransition,
    crosshairVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createKanoModelMotion();
export const pathVariants = __defaults.pathVariants;
export const pathTransition = __defaults.pathTransition;
export const crosshairVariants = __defaults.crosshairVariants;
export const labelVariants = __defaults.labelVariants;
