import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPolarAreaChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const sectorVariants: Variants = {
    hidden: {
      scale: 0,
      opacity: 0,
    },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const guidelineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: 0.2,
        duration: _d,
        ease: _e,
      },
    },
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.4 + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    sectorVariants,
    guidelineVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createPolarAreaChartMotion();
export const sectorVariants = __defaults.sectorVariants;
export const guidelineVariants = __defaults.guidelineVariants;
export const labelVariants = __defaults.labelVariants;
