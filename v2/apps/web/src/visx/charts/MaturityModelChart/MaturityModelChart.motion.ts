import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createMaturityModelChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.8;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const currentFillVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: _d,
        ease: _e,
      },
    },
  };

  const currentStrokeVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: _d, ease: _e },
        opacity: { duration: _d, ease: 'easeOut' },
      },
    },
  };

  const targetStrokeVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.8,
        pathLength: { duration: _d, ease: _e },
        opacity: { duration: _d, ease: 'easeOut' },
      },
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.3 + i * 0.08,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.5 + i * 0.08,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    currentFillVariants,
    currentStrokeVariants,
    targetStrokeVariants,
    dotVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createMaturityModelChartMotion();
export const currentFillVariants = __defaults.currentFillVariants;
export const currentStrokeVariants = __defaults.currentStrokeVariants;
export const targetStrokeVariants = __defaults.targetStrokeVariants;
export const dotVariants = __defaults.dotVariants;
export const labelVariants = __defaults.labelVariants;
