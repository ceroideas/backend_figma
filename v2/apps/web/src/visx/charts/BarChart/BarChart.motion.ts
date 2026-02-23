import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBarChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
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

  return {
    barVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBarChartMotion();
export const barVariants = __defaults.barVariants;
