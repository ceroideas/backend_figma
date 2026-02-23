export { deepMerge, unflattenOverrides, getNestedValue } from './deepMerge';
export {
  detectTimeGranularity,
  createDateFormatter,
  formatDateLabel,
  createValueFormatter,
  formatValue,
  formatPercent,
  formatCompact,
  formatCurrency,
  formatOrdinal,
  formatDuration,
  formatInteger,
} from './formatters';
export type { TimeGranularity, ValueFormatOptions } from './formatters';
export { padDomain, padDomainFromZero } from './domainPad';
// Note: Motion factories are canonical in @core/motion.
// The shim files utils/motionFactories.ts and utils/motionFactoryMeta.ts
// exist for backward compatibility with deep imports only.
// Note: rowMapping exports (findColumn, parseDate, etc.) are now canonical in @core/data.
// They are NOT re-exported from utils/index.ts to avoid duplicate-export collisions.
// Import from '@core/data' directly.
