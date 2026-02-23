import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createValueChainMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.15;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const chevronVariants: Variants = {
    hidden: { scaleX: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleX: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Support bars animate top-down with opacity + translateY */
  const supportVariants: Variants = {
    hidden: { opacity: 0, y: -12 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Labels fade in after the shape they belong to */
  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.3,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  /** Margin arrow fades in last */
  const marginVariants: Variants = {
    hidden: { opacity: 0, x: 8 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        delay: _b + 0.9,
        duration: _d,
        ease: 'easeOut',
      },
    },
  };

  return {
    chevronVariants,
    supportVariants,
    labelVariants,
    marginVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createValueChainMotion();
export const chevronVariants = __defaults.chevronVariants;
export const supportVariants = __defaults.supportVariants;
export const labelVariants = __defaults.labelVariants;
export const marginVariants = __defaults.marginVariants;
