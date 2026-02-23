import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRidgelineChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.7;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const ridgeVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    ridgeVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createRidgelineChartMotion();
export const ridgeVariants = __defaults.ridgeVariants;
