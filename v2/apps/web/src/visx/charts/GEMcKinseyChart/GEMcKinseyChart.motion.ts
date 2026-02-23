import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createGEMcKinseyChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.45;
  const _s = params?.stagger ?? 0.05;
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

  const bubbleVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.5 + i * 0.08,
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
        delay: _b + 0.6 + i * 0.08,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    cellVariants,
    bubbleVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createGEMcKinseyChartMotion();
export const cellVariants = __defaults.cellVariants;
export const bubbleVariants = __defaults.bubbleVariants;
export const labelVariants = __defaults.labelVariants;
