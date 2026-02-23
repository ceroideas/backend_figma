import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCustomerJourneyMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.12;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { opacity: 0, x: -20 },
    visible: (stage: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: _b + stage * _s, duration: _d, ease: _e },
    }),
  };

  const linkVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (stage: number) => ({
      opacity: 0.35,
      transition: { delay: _b + 0.4 + stage * _s, duration: 0.6, ease: _e },
    }),
  };

  return {
    nodeVariants,
    linkVariants,
  };
}

const __defaults = createCustomerJourneyMotion();
export const nodeVariants = __defaults.nodeVariants;
export const linkVariants = __defaults.linkVariants;
