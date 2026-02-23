import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSwotMatrixMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.12;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const quadrantVariants: Variants = {
    hidden: { opacity: 0, scale: 0.92 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + 0.4 + i * 0.06, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    quadrantVariants,
    itemVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSwotMatrixMotion();
export const quadrantVariants = __defaults.quadrantVariants;
export const itemVariants = __defaults.itemVariants;
