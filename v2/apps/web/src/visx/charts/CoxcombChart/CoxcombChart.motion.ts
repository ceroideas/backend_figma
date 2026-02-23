import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCoxcombChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.07;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const wedgeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.3,
        duration: _d,
      },
    }),
  };

  return {
    wedgeVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createCoxcombChartMotion();
export const wedgeVariants = __defaults.wedgeVariants;
export const labelVariants = __defaults.labelVariants;
