import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCumulativeFlowMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.8;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const clipTransition: Transition = {
    duration: _d,
    ease: _e,
    delay: _b,
  };

  return {
    clipVariants,
    clipTransition,
  };
}

const __defaults = createCumulativeFlowMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
