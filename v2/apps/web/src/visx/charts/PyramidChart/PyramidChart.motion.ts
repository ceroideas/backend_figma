import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPyramidChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pyramidVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'center' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'center',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  return {
    pyramidVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createPyramidChartMotion();
export const pyramidVariants = __defaults.pyramidVariants;
