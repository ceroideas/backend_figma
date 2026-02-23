import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createUnitEconomicsChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.15;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'bottom',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const fadeVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: _b + 0.4 + i * 0.08, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    barVariants,
    fadeVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createUnitEconomicsChartMotion();
export const barVariants = __defaults.barVariants;
export const fadeVariants = __defaults.fadeVariants;
