import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDCFSensitivityChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.03;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const cellVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const textVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.2,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    cellVariants,
    textVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDCFSensitivityChartMotion();
export const cellVariants = __defaults.cellVariants;
export const textVariants = __defaults.textVariants;
