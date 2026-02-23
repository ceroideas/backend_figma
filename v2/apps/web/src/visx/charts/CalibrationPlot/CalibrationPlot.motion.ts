import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCalibrationPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.45;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const clipTransition = (modelIdx: number): Transition => ({
    delay: _b + 0.5 + modelIdx * 0.2,
    duration: 0.8,
    ease: [0.25, 0.1, 0.25, 1] as any,
  });

  return { dotVariants, clipVariants, clipTransition };
}

const __defaults = createCalibrationPlotMotion();
export const dotVariants = __defaults.dotVariants;
export const clipVariants = __defaults.clipVariants;
export const clipTransition = __defaults.clipTransition;
