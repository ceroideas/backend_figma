import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSourcesUsesChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const sourceBarVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'bottom',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const useBarVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'bottom',
      transition: { delay: _b + 0.5 + i * 0.08, duration: _d, ease: _e },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + i * _s + 0.3, duration: _d },
    }),
  };

  return {
    sourceBarVariants,
    useBarVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSourcesUsesChartMotion();
export const sourceBarVariants = __defaults.sourceBarVariants;
export const useBarVariants = __defaults.useBarVariants;
export const labelVariants = __defaults.labelVariants;
