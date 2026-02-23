import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSimulationHistChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.03;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const lineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 0.8, duration: _d, ease: 'easeOut' },
    },
  };

  const statsVariants: Variants = {
    hidden: { opacity: 0, x: 10 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { delay: _b + 1.2, duration: _d, ease: 'easeOut' },
    },
  };

  const bandVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 0.6, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    barVariants,
    lineVariants,
    statsVariants,
    bandVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSimulationHistChartMotion();
export const barVariants = __defaults.barVariants;
export const lineVariants = __defaults.lineVariants;
export const statsVariants = __defaults.statsVariants;
export const bandVariants = __defaults.bandVariants;
