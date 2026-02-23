import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createQuantileDotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.008;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  return { dotVariants };
}

const __defaults = createQuantileDotMotion();
export const dotVariants = __defaults.dotVariants;
