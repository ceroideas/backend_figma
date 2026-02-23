import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createMarimekkoChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.04;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const rectVariants: Variants = {
    hidden: { scaleY: 0, scaleX: 0, opacity: 0, transformOrigin: 'bottom left' },
    visible: (i: number) => ({
      scaleY: 1,
      scaleX: 1,
      opacity: 1,
      transformOrigin: 'bottom left',
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    rectVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createMarimekkoChartMotion();
export const rectVariants = __defaults.rectVariants;
