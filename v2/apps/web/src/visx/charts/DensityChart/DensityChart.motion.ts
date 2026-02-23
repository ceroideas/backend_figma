import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDensityChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.0;
  const _s = params?.stagger ?? 0.02;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const areaRevealVariants: Variants = {
    hidden: { clipPath: 'inset(0 100% 0 0)' },
    visible: {
      clipPath: 'inset(0 0% 0 0)',
      transition: {
        duration: _d,
        ease: _e,
      },
    },
  };

  const rugVariants: Variants = {
    hidden: { scaleY: 0, opacity: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 0.5,
      transformOrigin: 'bottom',
      transition: {
        delay: _b + i * _s + 0.6,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    areaRevealVariants,
    rugVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDensityChartMotion();
export const areaRevealVariants = __defaults.areaRevealVariants;
export const rugVariants = __defaults.rugVariants;
