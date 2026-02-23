import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createGaugeChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const needleVariants: Variants = {
    hidden: { rotate: -135 },
    visible: {
      rotate: 0,
      transition: {
        type: 'spring',
        stiffness: 80,
        damping: 15,
        duration: _d,
      },
    },
  };

  const arcVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const centerTextVariants: Variants = {
    hidden: { opacity: 0, scale: 0.6 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { delay: 0.6, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    needleVariants,
    arcVariants,
    centerTextVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createGaugeChartMotion();
export const needleVariants = __defaults.needleVariants;
export const arcVariants = __defaults.arcVariants;
export const centerTextVariants = __defaults.centerTextVariants;
