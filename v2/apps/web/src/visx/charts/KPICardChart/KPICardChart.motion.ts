import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createKPICardChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.45;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const sparklineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { delay: _b + 0.3 + i * 0.1, duration: _d, ease: _e },
    }),
  };

  const valueVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + 0.15 + i * 0.1, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    cardVariants,
    sparklineVariants,
    valueVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createKPICardChartMotion();
export const cardVariants = __defaults.cardVariants;
export const sparklineVariants = __defaults.sparklineVariants;
export const valueVariants = __defaults.valueVariants;
