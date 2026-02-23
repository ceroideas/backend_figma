import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createReturnDistributionChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 1,
      transition: {
        delay: _b + _s * i,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Normal curve draws after bars */
  const curveClipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const curveClipTransition: Transition = {
    delay: _b + 0.6,
    duration: _d,
    ease: _e,
  };

  /** VaR lines fade in last */
  const varLineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: _b + 1.8,
        duration: _d,
        ease: 'easeOut',
      },
    },
  };

  /** Stats box fade in */
  const statsVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: _b + 2.0,
        duration: _d,
        ease: 'easeOut',
      },
    },
  };

  return {
    barVariants,
    curveClipVariants,
    curveClipTransition,
    varLineVariants,
    statsVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createReturnDistributionChartMotion();
export const barVariants = __defaults.barVariants;
export const curveClipVariants = __defaults.curveClipVariants;
export const curveClipTransition = __defaults.curveClipTransition;
export const varLineVariants = __defaults.varLineVariants;
export const statsVariants = __defaults.statsVariants;
