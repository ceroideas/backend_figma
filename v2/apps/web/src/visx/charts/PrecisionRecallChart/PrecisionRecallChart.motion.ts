import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPrecisionRecallMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.0;
  const _b = params?.delay ?? 0;

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const clipTransition = (modelIdx: number): Transition => ({
    delay: _b + modelIdx * 0.2,
    duration: _d,
    ease: [0.25, 0.1, 0.25, 1] as any,
  });

  const areaVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (modelIdx: number) => ({
      opacity: 1,
      transition: { delay: _b + modelIdx * 0.2 + _d * 0.5, duration: 0.4 },
    }),
  };

  return { clipVariants, clipTransition, areaVariants };
}

const __defaults = createPrecisionRecallMotion();
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
export const areaVariants = __defaults.areaVariants;
