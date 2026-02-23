// Re-export FanChart data layer — same domain logic, shared types
export type { FanDatum as RevenueForecastDatum, FanDataSet as RevenueForecastDataSet } from '../FanChart/FanChart.data';
export { resolveData, toExportRows, defaultDataSet, fromExportRows } from '../FanChart/FanChart.data';
