/**
 * Sample data for each renderer family — used for demo and testing.
 */
import type { ExportRow } from '../../types/chart';

export const SAMPLE_BAR: ExportRow[] = [
  { Category: 'Q1', Revenue: 4200, Costs: 3100, Profit: 1100 },
  { Category: 'Q2', Revenue: 5100, Costs: 3400, Profit: 1700 },
  { Category: 'Q3', Revenue: 4800, Costs: 3300, Profit: 1500 },
  { Category: 'Q4', Revenue: 6200, Costs: 3800, Profit: 2400 },
];

export const SAMPLE_LINE: ExportRow[] = [
  { Month: 'Jan', Sales: 120, Forecast: 115, Target: 130 },
  { Month: 'Feb', Sales: 135, Forecast: 128, Target: 130 },
  { Month: 'Mar', Sales: 142, Forecast: 140, Target: 130 },
  { Month: 'Apr', Sales: 128, Forecast: 138, Target: 130 },
  { Month: 'May', Sales: 155, Forecast: 150, Target: 130 },
  { Month: 'Jun', Sales: 168, Forecast: 160, Target: 130 },
];

export const SAMPLE_AREA: ExportRow[] = SAMPLE_LINE;

export const SAMPLE_PIE: ExportRow[] = [
  { Segment: 'Americas', Value: 42 },
  { Segment: 'Europe', Value: 28 },
  { Segment: 'Asia-Pacific', Value: 18 },
  { Segment: 'Middle East', Value: 8 },
  { Segment: 'Africa', Value: 4 },
];

export const SAMPLE_SCATTER: ExportRow[] = [
  { Group: 'A', X: 10, Y: 25, Size: 100 },
  { Group: 'A', X: 15, Y: 32, Size: 150 },
  { Group: 'A', X: 22, Y: 28, Size: 80 },
  { Group: 'B', X: 12, Y: 18, Size: 200 },
  { Group: 'B', X: 18, Y: 22, Size: 120 },
  { Group: 'B', X: 25, Y: 35, Size: 90 },
  { Group: 'C', X: 8, Y: 30, Size: 160 },
  { Group: 'C', X: 20, Y: 40, Size: 110 },
];

export const SAMPLE_STOCK: ExportRow[] = [
  { Date: '2024-01-02', Open: 150, High: 155, Low: 148, Close: 153, Volume: 5200000 },
  { Date: '2024-01-03', Open: 153, High: 158, Low: 151, Close: 156, Volume: 4800000 },
  { Date: '2024-01-04', Open: 156, High: 157, Low: 149, Close: 150, Volume: 6100000 },
  { Date: '2024-01-05', Open: 150, High: 154, Low: 147, Close: 152, Volume: 5500000 },
  { Date: '2024-01-08', Open: 152, High: 160, Low: 151, Close: 159, Volume: 7200000 },
  { Date: '2024-01-09', Open: 159, High: 162, Low: 155, Close: 157, Volume: 4900000 },
  { Date: '2024-01-10', Open: 157, High: 163, Low: 156, Close: 161, Volume: 5800000 },
  { Date: '2024-01-11', Open: 161, High: 165, Low: 158, Close: 164, Volume: 6500000 },
];

export const SAMPLE_COMBO: ExportRow[] = [
  { Month: 'Jan', Revenue: 4200, Units: 320 },
  { Month: 'Feb', Revenue: 5100, Units: 380 },
  { Month: 'Mar', Revenue: 4800, Units: 350 },
  { Month: 'Apr', Revenue: 6200, Units: 420 },
  { Month: 'May', Revenue: 5500, Units: 390 },
  { Month: 'Jun', Revenue: 7100, Units: 480 },
];

export const SAMPLE_STAT: ExportRow[] = [
  { Metric: 'Latency', Value: 45 },
  { Metric: 'Latency', Value: 52 },
  { Metric: 'Latency', Value: 48 },
  { Metric: 'Latency', Value: 120 },
  { Metric: 'Latency', Value: 55 },
  { Metric: 'Latency', Value: 42 },
  { Metric: 'Latency', Value: 58 },
  { Metric: 'Latency', Value: 65 },
  { Metric: 'Latency', Value: 49 },
  { Metric: 'Latency', Value: 53 },
];

export const SAMPLE_WATERFALL: ExportRow[] = [
  { Item: 'Opening', Amount: 1000 },
  { Item: 'Revenue', Amount: 500 },
  { Item: 'COGS', Amount: -200 },
  { Item: 'OpEx', Amount: -150 },
  { Item: 'Tax', Amount: -50 },
  { Item: 'Other', Amount: 30 },
];

export const SAMPLE_FUNNEL: ExportRow[] = [
  { Stage: 'Awareness', Count: 10000 },
  { Stage: 'Interest', Count: 6000 },
  { Stage: 'Consideration', Count: 3500 },
  { Stage: 'Intent', Count: 2000 },
  { Stage: 'Purchase', Count: 800 },
];

export const SAMPLE_RADAR: ExportRow[] = [
  { Attribute: 'Speed', Product_A: 80, Product_B: 65 },
  { Attribute: 'Reliability', Product_A: 90, Product_B: 85 },
  { Attribute: 'Comfort', Product_A: 70, Product_B: 80 },
  { Attribute: 'Safety', Product_A: 85, Product_B: 75 },
  { Attribute: 'Price', Product_A: 60, Product_B: 90 },
];

/** Get sample data for a renderer family */
export function getSampleData(renderer: string): ExportRow[] {
  switch (renderer) {
    case 'bar': return SAMPLE_BAR;
    case 'line': return SAMPLE_LINE;
    case 'area': return SAMPLE_AREA;
    case 'pie': return SAMPLE_PIE;
    case 'scatter': return SAMPLE_SCATTER;
    case 'stock': return SAMPLE_STOCK;
    case 'combo': return SAMPLE_COMBO;
    case 'stat': return SAMPLE_STAT;
    case 'misc': return SAMPLE_WATERFALL;
    default: return SAMPLE_BAR;
  }
}
