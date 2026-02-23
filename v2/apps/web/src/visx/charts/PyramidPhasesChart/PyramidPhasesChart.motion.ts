import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPyramidPhasesMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.65;
  const _s = params?.stagger ?? 0.14;
  const _e: any = params?.ease ?? [0.22, 1, 0.36, 1];
  const _b = params?.delay ?? 0;

  // Tiers rise from below with slight scale
  const tierVariants: Variants = {
    hidden: { opacity: 0, y: 24, scale: 0.96 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  // Labels slide in from left
  const labelVariants: Variants = {
    hidden: { opacity: 0, x: -14 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: _b + i * _s + _d * 0.35, duration: _d * 0.55, ease: _e },
    }),
  };

  // Icons pop with overshoot spring
  const iconVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + i * _s + _d * 0.55,
        duration: 0.4,
        ease: [0.34, 1.56, 0.64, 1],
      },
    }),
  };

  return { tierVariants, labelVariants, iconVariants };
}

const __defaults = createPyramidPhasesMotion();
export const tierVariants = __defaults.tierVariants;
export const labelVariants = __defaults.labelVariants;
export const iconVariants = __defaults.iconVariants;
