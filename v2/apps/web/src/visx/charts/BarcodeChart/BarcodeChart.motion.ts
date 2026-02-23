import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBarcodeChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.3;
  const _s = params?.stagger ?? 0.02;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const lineVariants: Variants = {
    hidden: { opacity: 0, scaleY: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scaleY: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const axisVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: _b + 0.8,
        duration: _d,
      },
    },
  };

  return {
    lineVariants,
    axisVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBarcodeChartMotion();
export const lineVariants = __defaults.lineVariants;
export const axisVariants = __defaults.axisVariants;
