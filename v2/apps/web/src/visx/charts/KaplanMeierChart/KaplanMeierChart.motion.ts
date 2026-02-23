import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createKaplanMeierChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.5;
  const _s = params?.stagger ?? 0.3;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const lineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (groupIndex: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          delay: _b + groupIndex * _s,
          duration: _d,
          ease: _e,
        },
        opacity: {
          delay: _b + groupIndex * _s,
          duration: _d,
        },
      },
    }),
  };

  /** Censoring ticks fade in after the line draws */
  const censorVariants: Variants = {
    hidden: { opacity: 0, scaleY: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scaleY: 1,
      transition: {
        delay: _b + 0.8 + i * 0.06,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    lineVariants,
    censorVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createKaplanMeierChartMotion();
export const lineVariants = __defaults.lineVariants;
export const censorVariants = __defaults.censorVariants;
