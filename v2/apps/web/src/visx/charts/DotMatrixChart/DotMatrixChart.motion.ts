import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDotMatrixChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.25;
  const _s = params?.stagger ?? 0.015;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e, // spring-like overshoot
      },
    }),
  };

  return {
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDotMatrixChartMotion();
export const dotVariants = __defaults.dotVariants;
