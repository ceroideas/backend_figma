import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCapitalStructureChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const stackBarVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'bottom',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const lineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { delay: _b + 0.6, duration: _d, ease: 'easeInOut' },
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 0.8 + i * 0.08, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    stackBarVariants,
    lineVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createCapitalStructureChartMotion();
export const stackBarVariants = __defaults.stackBarVariants;
export const lineVariants = __defaults.lineVariants;
export const dotVariants = __defaults.dotVariants;
