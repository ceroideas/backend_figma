import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRadialLineChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 2;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: _d,
          ease: _e,
        },
        opacity: {
          duration: _d,
          ease: 'easeOut',
        },
      },
    },
  };

  const areaVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 0.1,
      transition: {
        delay: 0.5,
        duration: _d,
        ease: 'easeOut',
      },
    },
  };

  return {
    pathVariants,
    areaVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createRadialLineChartMotion();
export const pathVariants = __defaults.pathVariants;
export const areaVariants = __defaults.areaVariants;
