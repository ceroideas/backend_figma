import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createAnsoffMatrixMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.15;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const cellVariants: Variants = {
    hidden: { opacity: 0, scale: 0.85 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const contentVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + 0.5 + i * 0.1, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    cellVariants,
    contentVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createAnsoffMatrixMotion();
export const cellVariants = __defaults.cellVariants;
export const contentVariants = __defaults.contentVariants;
