import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDealTimelineChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'left',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const milestoneVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.5 + i * 0.12,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    barVariants,
    milestoneVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDealTimelineChartMotion();
export const barVariants = __defaults.barVariants;
export const milestoneVariants = __defaults.milestoneVariants;
