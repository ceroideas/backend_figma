import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createFootballFieldChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'center' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'center',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const midpointVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s + 0.3, duration: _d, ease: 'easeOut' },
    }),
  };

  const lineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 0.5, duration: _d },
    },
  };

  return {
    barVariants,
    midpointVariants,
    lineVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createFootballFieldChartMotion();
export const barVariants = __defaults.barVariants;
export const midpointVariants = __defaults.midpointVariants;
export const lineVariants = __defaults.lineVariants;
