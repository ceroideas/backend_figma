import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSectorRotationChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const bubbleVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 0.3 + i * 0.06, duration: _d, ease: _e },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + 0.8 + i * 0.04, duration: _d, ease: 'easeOut' },
    }),
  };

  const quadrantBgVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: _d, ease: 'easeOut' },
    },
  };

  const crosshairVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: _d, ease: 'easeOut' },
    },
  };

  return {
    bubbleVariants,
    labelVariants,
    quadrantBgVariants,
    crosshairVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSectorRotationChartMotion();
export const bubbleVariants = __defaults.bubbleVariants;
export const labelVariants = __defaults.labelVariants;
export const quadrantBgVariants = __defaults.quadrantBgVariants;
export const crosshairVariants = __defaults.crosshairVariants;
