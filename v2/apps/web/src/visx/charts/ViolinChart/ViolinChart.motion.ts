import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createViolinChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.8;
  const _s = params?.stagger ?? 0.12;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const violinVariants: Variants = {
    hidden: {
      scaleX: 0,
      opacity: 0,
    },
    visible: (i: number) => ({
      scaleX: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    violinVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createViolinChartMotion();
export const violinVariants = __defaults.violinVariants;
