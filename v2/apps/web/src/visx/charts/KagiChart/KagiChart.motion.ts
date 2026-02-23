import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createKagiChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.3;
  const _s = params?.stagger ?? 0.3;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const segmentVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: _d,
          ease: _e,
          delay: _b + i * _s,
        },
        opacity: {
          duration: _d,
          delay: _b + i * _s,
        },
      },
    }),
  };

  const connectorVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: _d,
          ease: _e,
          delay: _b + i * _s + 0.25,
        },
        opacity: {
          duration: _d,
          delay: _b + i * _s + 0.25,
        },
      },
    }),
  };

  return {
    segmentVariants,
    connectorVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createKagiChartMotion();
export const segmentVariants = __defaults.segmentVariants;
export const connectorVariants = __defaults.connectorVariants;
