import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createButterflyChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.07;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const leftBarVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'right' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'right',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const rightBarVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'left',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  return {
    leftBarVariants,
    rightBarVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createButterflyChartMotion();
export const leftBarVariants = __defaults.leftBarVariants;
export const rightBarVariants = __defaults.rightBarVariants;
