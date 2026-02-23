import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createParliamentChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.25;
  const _s = params?.stagger ?? 0.012;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const seatVariants: Variants = {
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

  const legendVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        delay: _b + 1.0,
        duration: _d,
        ease: 'easeOut',
      },
    },
  };

  return {
    seatVariants,
    legendVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createParliamentChartMotion();
export const seatVariants = __defaults.seatVariants;
export const legendVariants = __defaults.legendVariants;
