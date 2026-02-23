import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCompetitivePositioningChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const axisVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: _d,
        ease: _e,
      },
    },
  };

  const bubbleVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.3 + i * 0.08,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.5 + i * 0.08,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const quadrantLabelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.2 + i * 0.1,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    axisVariants,
    bubbleVariants,
    labelVariants,
    quadrantLabelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createCompetitivePositioningChartMotion();
export const axisVariants = __defaults.axisVariants;
export const bubbleVariants = __defaults.bubbleVariants;
export const labelVariants = __defaults.labelVariants;
export const quadrantLabelVariants = __defaults.quadrantLabelVariants;
