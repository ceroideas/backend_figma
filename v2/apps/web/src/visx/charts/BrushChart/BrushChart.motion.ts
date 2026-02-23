import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBrushChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.6;
  const _s = params?.stagger ?? 0.03;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const mainClipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const mainClipTransition: Transition = {
    duration: _d,
    ease: _e,
  };

  const brushClipVariants: Variants = {
    hidden: { width: 0 },
    visible: { width: '100%' },
  };

  const brushClipTransition: Transition = {
    duration: _d,
    delay: 0.6,
    ease: _e,
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + 1.2 + i * _s, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    mainClipVariants,
    mainClipTransition,
    brushClipVariants,
    brushClipTransition,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBrushChartMotion();
export const mainClipVariants = __defaults.mainClipVariants;
export const mainClipTransition = __defaults.mainClipTransition;
export const brushClipVariants = __defaults.brushClipVariants;
export const brushClipTransition = __defaults.brushClipTransition;
export const dotVariants = __defaults.dotVariants;
