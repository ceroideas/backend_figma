import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createImpactEffortChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const quadrantVariants: Variants = {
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
        delay: _b + 0.4 + i * 0.06,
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
        delay: _b + 0.5 + i * 0.06,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    quadrantVariants,
    bubbleVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createImpactEffortChartMotion();
export const quadrantVariants = __defaults.quadrantVariants;
export const bubbleVariants = __defaults.bubbleVariants;
export const labelVariants = __defaults.labelVariants;
