import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBulletChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const bulletVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'left',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  return {
    bulletVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBulletChartMotion();
export const bulletVariants = __defaults.bulletVariants;
