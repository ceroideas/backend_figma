import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRadarChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (seriesIndex: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          delay: _b + seriesIndex * _s,
          duration: _d,
          ease: _e,
        },
        opacity: {
          delay: _b + seriesIndex * _s,
          duration: _d,
          ease: 'easeOut',
        },
      },
    }),
  };

  const fillVariants: Variants = {
    hidden: { opacity: 0, scale: 0.85 },
    visible: (seriesIndex: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + seriesIndex * _s + 0.6,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const pulseVariants: Variants = {
    idle: { scale: 1, opacity: 1 },
    pulse: {
      scale: [1, 1.015, 1],
      opacity: [1, 0.85, 1],
      transition: {
        duration: _d,
        ease: 'easeInOut',
        repeat: Infinity,
        repeatType: 'loop',
      },
    },
  };

  return {
    pathVariants,
    fillVariants,
    pulseVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createRadarChartMotion();
export const pathVariants = __defaults.pathVariants;
export const fillVariants = __defaults.fillVariants;
export const pulseVariants = __defaults.pulseVariants;
