import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPointFigureChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.35;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const symbolVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: ([colDelay, boxDelay]: [number, number]) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + colDelay * _s + boxDelay * 0.02,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    symbolVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createPointFigureChartMotion();
export const symbolVariants = __defaults.symbolVariants;
