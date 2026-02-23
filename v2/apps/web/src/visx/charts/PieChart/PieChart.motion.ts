import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPieChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pieSliceVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: 0.8,
    },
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

  return {
    pieSliceVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createPieChartMotion();
export const pieSliceVariants = __defaults.pieSliceVariants;
