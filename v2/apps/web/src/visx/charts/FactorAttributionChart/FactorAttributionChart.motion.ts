import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createFactorAttributionChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleX: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleX: 1,
      opacity: 1,
      transition: {
        delay: _b + _s * i,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Value labels fade in after bars */
  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + _s * i + 0.3,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    barVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createFactorAttributionChartMotion();
export const barVariants = __defaults.barVariants;
export const labelVariants = __defaults.labelVariants;
