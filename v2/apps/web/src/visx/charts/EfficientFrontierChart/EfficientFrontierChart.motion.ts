import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createEfficientFrontierChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.03;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const lineDrawVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { delay: _b + 0.6, duration: _d, ease: _e },
    },
  };

  const cmlVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { delay: _b + 1.5, duration: _d, ease: _e },
    },
  };

  return {
    dotVariants,
    lineDrawVariants,
    cmlVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createEfficientFrontierChartMotion();
export const dotVariants = __defaults.dotVariants;
export const lineDrawVariants = __defaults.lineDrawVariants;
export const cmlVariants = __defaults.cmlVariants;
