import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createQQPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.35;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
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

  const lineDrawVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        duration: _d,
        ease: _e,
      },
    },
  };

  return {
    dotVariants,
    lineDrawVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createQQPlotMotion();
export const dotVariants = __defaults.dotVariants;
export const lineDrawVariants = __defaults.lineDrawVariants;
