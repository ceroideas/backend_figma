import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createAdjacencyMatrixMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.35;
  const _s = params?.stagger ?? 0.04;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const cellVariants: Variants = {
    hidden: { opacity: 0, scale: 0.6 },
    visible: (diag: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + diag * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    cellVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createAdjacencyMatrixMotion();
export const cellVariants = __defaults.cellVariants;
