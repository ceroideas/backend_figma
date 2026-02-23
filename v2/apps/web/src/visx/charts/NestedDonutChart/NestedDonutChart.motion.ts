import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createNestedDonutChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const arcVariants: Variants = {
    hidden: { opacity: 0, scale: 0.7 },
    visible: (ctx: { ring: number; index: number }) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: ctx.ring * 0.6 + ctx.index * 0.05,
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
      transition: {
        delay: 0.3,
        duration: _d,
        ease: _e,
      },
    },
  };

  return {
    arcVariants,
    centerTextVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createNestedDonutChartMotion();
export const arcVariants = __defaults.arcVariants;
export const centerTextVariants = __defaults.centerTextVariants;
