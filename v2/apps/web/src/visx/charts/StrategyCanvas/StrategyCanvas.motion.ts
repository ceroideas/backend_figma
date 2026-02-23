import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createStrategyCanvasMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.5;
  const _s = params?.stagger ?? 0.3;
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

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (custom: { seriesIndex: number; dotIndex: number }) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: custom.seriesIndex * 0.3 + 1.5 + custom.dotIndex * 0.05,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    pathVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createStrategyCanvasMotion();
export const pathVariants = __defaults.pathVariants;
export const dotVariants = __defaults.dotVariants;
