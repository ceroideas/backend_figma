import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDonutChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const arcVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const centerTextVariants: Variants = {
    hidden: { opacity: 0, scale: 0.6 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { delay: 0.4, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    arcVariants,
    centerTextVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDonutChartMotion();
export const arcVariants = __defaults.arcVariants;
export const centerTextVariants = __defaults.centerTextVariants;
