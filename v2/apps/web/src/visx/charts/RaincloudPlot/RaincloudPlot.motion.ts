import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRaincloudPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.2;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const densityVariants: Variants = {
    hidden: { opacity: 0, scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      opacity: 1,
      scaleY: 1,
      transformOrigin: 'bottom',
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const boxVariants: Variants = {
    hidden: { opacity: 0, scaleX: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scaleX: 1,
      transition: {
        delay: _b + i * _s + 0.3,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const stripDotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.5,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    densityVariants,
    boxVariants,
    stripDotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createRaincloudPlotMotion();
export const densityVariants = __defaults.densityVariants;
export const boxVariants = __defaults.boxVariants;
export const stripDotVariants = __defaults.stripDotVariants;
