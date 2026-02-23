import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSCurveChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.8;
  const _s = params?.stagger ?? 0.15;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const curveVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: _d, ease: _e },
        opacity: { duration: _d, ease: 'easeOut' },
      },
    },
  };

  const phaseZoneVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.3 + i * 0.15,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const phaseLabelVariants: Variants = {
    hidden: { opacity: 0, y: -6 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: _b + 0.6 + i * 0.15,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const phaseLineVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.4 + i * 0.15,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    curveVariants,
    phaseZoneVariants,
    phaseLabelVariants,
    phaseLineVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSCurveChartMotion();
export const curveVariants = __defaults.curveVariants;
export const phaseZoneVariants = __defaults.phaseZoneVariants;
export const phaseLabelVariants = __defaults.phaseLabelVariants;
export const phaseLineVariants = __defaults.phaseLineVariants;
