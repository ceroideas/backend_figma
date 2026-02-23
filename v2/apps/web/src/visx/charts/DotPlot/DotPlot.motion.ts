import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDotPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.3;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const lineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s + 0.15, duration: _d, ease: _e },
    }),
  };

  return {
    lineVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDotPlotMotion();
export const lineVariants = __defaults.lineVariants;
export const dotVariants = __defaults.dotVariants;
