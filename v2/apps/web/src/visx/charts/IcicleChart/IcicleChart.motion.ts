import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createIcicleChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const rectVariants: Variants = {
    hidden: ({ depth }: { depth: number; indexInLevel: number }) => ({
      y: depth * -30,
      opacity: 0,
    }),
    visible: ({
      depth,
      indexInLevel,
    }: {
      depth: number;
      indexInLevel: number;
    }) => ({
      y: 0,
      opacity: 1,
      transition: {
        delay: _b + depth * _s + indexInLevel * 0.03,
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
const __defaults = createIcicleChartMotion();
export const rectVariants = __defaults.rectVariants;
