import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createMilestoneTimelineChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.15;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const phaseVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'left',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const diamondVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 0.6 + i * 0.08, duration: _d, ease: _e },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0, y: 4 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: _b + 0.7 + i * 0.08, duration: _d, ease: 'easeOut' },
    }),
  };

  const todayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: _b + 1.2, duration: _d, ease: 'easeOut' },
    },
  };

  return {
    phaseVariants,
    diamondVariants,
    labelVariants,
    todayVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createMilestoneTimelineChartMotion();
export const phaseVariants = __defaults.phaseVariants;
export const diamondVariants = __defaults.diamondVariants;
export const labelVariants = __defaults.labelVariants;
export const todayVariants = __defaults.todayVariants;
