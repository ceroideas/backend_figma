import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createErrorBarChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const whiskerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + i * _s + 0.35, duration: _d, ease: _e },
    }),
  };

  return {
    barVariants,
    whiskerVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createErrorBarChartMotion();
export const barVariants = __defaults.barVariants;
export const whiskerVariants = __defaults.whiskerVariants;
