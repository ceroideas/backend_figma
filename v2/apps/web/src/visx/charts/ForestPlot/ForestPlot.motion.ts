import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createForestPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const ciLineVariants: Variants = {
    hidden: { scaleX: 0 },
    visible: (i: number) => ({
      scaleX: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const squareVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s + 0.3, duration: _d, ease: 'easeOut' },
    }),
  };

  const diamondVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 1.0, duration: _d, ease: 'easeOut' },
    },
  };

  const nullLineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 0.2, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    ciLineVariants,
    squareVariants,
    diamondVariants,
    nullLineVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createForestPlotMotion();
export const ciLineVariants = __defaults.ciLineVariants;
export const squareVariants = __defaults.squareVariants;
export const diamondVariants = __defaults.diamondVariants;
export const nullLineVariants = __defaults.nullLineVariants;
