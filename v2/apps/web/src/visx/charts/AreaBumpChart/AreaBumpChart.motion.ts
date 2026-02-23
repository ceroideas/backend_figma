import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createAreaBumpChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const streamVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const streamTransition: Transition = {
    duration: _d,
    ease: _e,
  };

  return {
    streamVariants,
    streamTransition,
  };
}

// Static defaults for backward compatibility
const __defaults = createAreaBumpChartMotion();
export const streamVariants = __defaults.streamVariants;
export const streamTransition = __defaults.streamTransition;
