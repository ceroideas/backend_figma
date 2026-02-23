import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBoxPlotChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const boxVariants: Variants = {
    hidden: {
      scaleY: 0,
      opacity: 0,
    },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const whiskerVariants: Variants = {
    hidden: {
      scaleY: 0,
      opacity: 0,
    },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.2,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const outlierVariants: Variants = {
    hidden: {
      scale: 0,
      opacity: 0,
    },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.4,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    boxVariants,
    whiskerVariants,
    outlierVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBoxPlotChartMotion();
export const boxVariants = __defaults.boxVariants;
export const whiskerVariants = __defaults.whiskerVariants;
export const outlierVariants = __defaults.outlierVariants;
