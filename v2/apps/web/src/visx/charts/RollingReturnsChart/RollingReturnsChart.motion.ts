import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRollingReturnsChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.8;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const clipTransition = (delay: number): Transition => ({
    duration: _d,
    delay,
    ease: _e,
  });

  /** Band fade-in after lines draw */
  const bandVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: _b + 0.6,
        duration: _d,
        ease: 'easeOut',
      },
    },
  };

  return {
    clipVariants,
    clipTransition,
    bandVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createRollingReturnsChartMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const bandVariants = __defaults.bandVariants;
