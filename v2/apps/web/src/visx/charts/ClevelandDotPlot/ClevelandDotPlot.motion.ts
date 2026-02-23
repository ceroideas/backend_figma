import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createClevelandDotPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.45;
  const _s = params?.stagger ?? 0.07;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const lineVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'left',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s + 0.3, duration: _d, ease: _e },
    }),
  };

  return {
    lineVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createClevelandDotPlotMotion();
export const lineVariants = __defaults.lineVariants;
export const dotVariants = __defaults.dotVariants;
