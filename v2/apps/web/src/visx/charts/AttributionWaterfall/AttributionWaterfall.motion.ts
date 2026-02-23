import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createAttributionWaterfallMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleY: 0, opacity: 0 },
    visible: (custom: [number, string]) => {
      const [i, baseline] = custom;
      return {
        scaleY: 1,
        opacity: 1,
        transition: { delay: _b + i * _s, duration: _d, ease: _e },
      };
    },
  };

  return {
    barVariants,
  };
}

const __defaults = createAttributionWaterfallMotion();
export const barVariants = __defaults.barVariants;
