import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPackChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.03;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const circleVariants: Variants = {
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

  return {
    circleVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createPackChartMotion();
export const circleVariants = __defaults.circleVariants;
