import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCashFlowTimelineChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0 },
    visible: (i: number) => ({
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

  const annotationVariants: Variants = {
    hidden: { opacity: 0, y: -8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        delay: _b + 1.0,
        duration: _d,
        ease: _e,
      },
    },
  };

  return {
    barVariants,
    labelVariants,
    annotationVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createCashFlowTimelineChartMotion();
export const barVariants = __defaults.barVariants;
export const labelVariants = __defaults.labelVariants;
export const annotationVariants = __defaults.annotationVariants;
