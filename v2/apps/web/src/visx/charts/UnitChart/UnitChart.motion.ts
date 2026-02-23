import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createUnitChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.25;
  const _s = params?.stagger ?? 0.04;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const unitVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e, // spring-like overshoot
      },
    }),
  };

  const rowLabelVariants: Variants = {
    hidden: { opacity: 0, x: -8 },
    visible: (row: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: _b + row * _s,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    unitVariants,
    rowLabelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createUnitChartMotion();
export const unitVariants = __defaults.unitVariants;
export const rowLabelVariants = __defaults.rowLabelVariants;
