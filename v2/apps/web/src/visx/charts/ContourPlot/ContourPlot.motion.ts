import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createContourPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.015;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const contourVariants: Variants = {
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

  const dotVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + 0.8 + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    contourVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createContourPlotMotion();
export const contourVariants = __defaults.contourVariants;
export const dotVariants = __defaults.dotVariants;
