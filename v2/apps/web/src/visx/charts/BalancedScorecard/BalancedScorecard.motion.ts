import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createBalancedScorecardMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.1;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const quadrantVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const barVariants: Variants = {
    hidden: { scaleX: 0, transformOrigin: 'left center' },
    visible: (i: number) => ({
      scaleX: 1,
      transformOrigin: 'left center',
      transition: {
        delay: _b + 0.2 + i * 0.04,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const targetVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + 0.5 + i * 0.04,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const badgeVariants: Variants = {
    hidden: { opacity: 0, scale: 0.6 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + 0.6 + i * 0.04,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const centerVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + 0.8,
        duration: _d,
        ease: _e,
      },
    },
  };

  return {
    quadrantVariants,
    barVariants,
    targetVariants,
    badgeVariants,
    centerVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createBalancedScorecardMotion();
export const quadrantVariants = __defaults.quadrantVariants;
export const barVariants = __defaults.barVariants;
export const targetVariants = __defaults.targetVariants;
export const badgeVariants = __defaults.badgeVariants;
export const centerVariants = __defaults.centerVariants;
