import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createStrategyMapChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.12;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const laneVariants: Variants = {
    hidden: { opacity: 0, x: -30 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const nodeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.5 + i * 0.06,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const arrowVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay: _b + 0.9 + i * 0.04, duration: _d, ease: _e },
        opacity: { delay: _b + 0.9 + i * 0.04, duration: _d },
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.6 + i * 0.06,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    laneVariants,
    nodeVariants,
    arrowVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createStrategyMapChartMotion();
export const laneVariants = __defaults.laneVariants;
export const nodeVariants = __defaults.nodeVariants;
export const arrowVariants = __defaults.arrowVariants;
export const labelVariants = __defaults.labelVariants;
