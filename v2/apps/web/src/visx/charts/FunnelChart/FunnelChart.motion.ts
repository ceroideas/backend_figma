import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createFunnelChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.12;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const stageVariants: Variants = {
    hidden: { opacity: 0, scaleY: 0.3 },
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

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.3,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    stageVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createFunnelChartMotion();
export const stageVariants = __defaults.stageVariants;
export const labelVariants = __defaults.labelVariants;
