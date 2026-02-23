import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createProportionalSymbolMapMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.05;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const bubbleVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + _s * i,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    bubbleVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createProportionalSymbolMapMotion();
export const bubbleVariants = __defaults.bubbleVariants;
