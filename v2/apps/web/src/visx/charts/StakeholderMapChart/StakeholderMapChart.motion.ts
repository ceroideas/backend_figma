import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createStakeholderMapChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const bubbleVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + _s * i,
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
        delay: _b + _s * i + 0.35,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    bubbleVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createStakeholderMapChartMotion();
export const bubbleVariants = __defaults.bubbleVariants;
export const labelVariants = __defaults.labelVariants;
