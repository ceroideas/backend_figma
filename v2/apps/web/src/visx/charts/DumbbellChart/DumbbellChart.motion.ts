import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDumbbellChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const dumbbellLineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const dumbbellDotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s + 0.3, duration: _d, ease: _e },
    }),
  };

  return {
    dumbbellLineVariants,
    dumbbellDotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDumbbellChartMotion();
export const dumbbellLineVariants = __defaults.dumbbellLineVariants;
export const dumbbellDotVariants = __defaults.dumbbellDotVariants;
