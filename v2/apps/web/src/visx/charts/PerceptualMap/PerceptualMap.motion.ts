import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createPerceptualMapMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.0;
  const _s = params?.stagger ?? 0.07;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const crosshairVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: _d,
          ease: _e,
        },
        opacity: {
          duration: _d,
          ease: 'easeOut',
        },
      },
    },
  };

  /** Brand dots pop in with staggered scale */
  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.8 + i * 0.07,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Brand labels fade in after their dots */
  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 1.0 + i * 0.07,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  /** Axis endpoint dimension labels fade in after crosshair draws */
  const endpointLabelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: _b + 0.7,
        duration: _d,
        ease: 'easeOut',
      },
    },
  };

  return {
    crosshairVariants,
    dotVariants,
    labelVariants,
    endpointLabelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createPerceptualMapMotion();
export const crosshairVariants = __defaults.crosshairVariants;
export const dotVariants = __defaults.dotVariants;
export const labelVariants = __defaults.labelVariants;
export const endpointLabelVariants = __defaults.endpointLabelVariants;
