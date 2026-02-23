import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBenchmarkingChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const bandVariants: Variants = {
    hidden: { scaleX: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleX: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 0.6 + i * 0.08, duration: _d, ease: _e },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0, x: -8 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: _b + 0.3 + i * 0.08, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    bandVariants,
    dotVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBenchmarkingChartMotion();
export const bandVariants = __defaults.bandVariants;
export const dotVariants = __defaults.dotVariants;
export const labelVariants = __defaults.labelVariants;
