import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createYieldCurveChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.0;
  const _s = params?.stagger ?? 0.5;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const lineDrawVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const dotVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (delay: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay, duration: _d, ease: _e },
    }),
  };

  return {
    lineDrawVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createYieldCurveChartMotion();
export const lineDrawVariants = __defaults.lineDrawVariants;
export const dotVariants = __defaults.dotVariants;
