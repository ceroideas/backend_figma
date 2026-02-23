import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDrawdownChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.8;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const clipTransition: Transition = {
    duration: _d,
    ease: _e,
    delay: _b + 0.2,
  };

  const clipVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left' },
    visible: {
      scaleX: 1,
      transformOrigin: 'left',
      transition: { duration: _d, ease: _e, delay: _b + 0.2 },
    },
  };

  return {
    clipTransition,
    clipVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDrawdownChartMotion();
export const clipTransition = __defaults.clipTransition;
export const clipVariants = __defaults.clipVariants;
