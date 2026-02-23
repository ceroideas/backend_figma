import { describe, it, expect } from 'vitest';
import { mapToCartesian, mapToPie, mapToScatter, mapToOHLC } from '../data/mapData';

const ROWS = [
  { Month: 'Jan', Revenue: 100, Costs: 60 },
  { Month: 'Feb', Revenue: 120, Costs: 70 },
  { Month: 'Mar', Revenue: 140, Costs: 80 },
];

describe('mapToCartesian', () => {
  it('detects label and numeric columns', () => {
    const result = mapToCartesian(ROWS);
    expect(result.categories).toEqual(['Jan', 'Feb', 'Mar']);
    expect(result.series).toHaveLength(2);
    expect(result.series[0].key).toBe('Revenue');
    expect(result.series[1].key).toBe('Costs');
  });

  it('maps values correctly', () => {
    const result = mapToCartesian(ROWS);
    expect(result.series[0].values).toEqual([100, 120, 140]);
  });

  it('handles empty data', () => {
    const result = mapToCartesian([]);
    expect(result.categories).toEqual([]);
    expect(result.series).toEqual([]);
  });

  it('respects column mapping', () => {
    const result = mapToCartesian(ROWS, { label: 'Month', values: 'Revenue' });
    expect(result.series).toHaveLength(1);
    expect(result.series[0].key).toBe('Revenue');
  });
});

describe('mapToPie', () => {
  const PIE_ROWS = [
    { Segment: 'A', Value: 40 },
    { Segment: 'B', Value: 30 },
    { Segment: 'C', Value: 20 },
  ];

  it('maps label + value', () => {
    const result = mapToPie(PIE_ROWS);
    expect(result).toHaveLength(3);
    expect(result[0]).toEqual({ label: 'A', value: 40 });
  });

  it('filters out zero values', () => {
    const rows = [...PIE_ROWS, { Segment: 'D', Value: 0 }];
    expect(mapToPie(rows)).toHaveLength(3);
  });
});

describe('mapToScatter', () => {
  const SCATTER_ROWS = [
    { Group: 'A', X: 10, Y: 20, Size: 5 },
    { Group: 'A', X: 15, Y: 25, Size: 8 },
    { Group: 'B', X: 12, Y: 18, Size: 3 },
  ];

  it('maps x, y, size, and group', () => {
    const result = mapToScatter(SCATTER_ROWS);
    expect(result).toHaveLength(3);
    expect(result[0].x).toBe(10);
    expect(result[0].y).toBe(20);
    expect(result[0].group).toBe('A');
  });

  it('handles missing size column', () => {
    const rows = [{ X: 1, Y: 2 }, { X: 3, Y: 4 }];
    const result = mapToScatter(rows);
    expect(result).toHaveLength(2);
    expect(result[0].size).toBeUndefined();
  });
});

describe('mapToOHLC', () => {
  const STOCK_ROWS = [
    { Date: '2024-01-02', Open: 150, High: 155, Low: 148, Close: 153, Volume: 5200000 },
    { Date: '2024-01-03', Open: 153, High: 158, Low: 151, Close: 156, Volume: 4800000 },
  ];

  it('detects OHLC columns by alias', () => {
    const result = mapToOHLC(STOCK_ROWS);
    expect(result).toHaveLength(2);
    expect(result[0].open).toBe(150);
    expect(result[0].high).toBe(155);
    expect(result[0].low).toBe(148);
    expect(result[0].close).toBe(153);
    expect(result[0].volume).toBe(5200000);
  });

  it('returns empty for missing critical columns', () => {
    const rows = [{ Date: '2024-01-02', Foo: 10, Bar: 20 }];
    const result = mapToOHLC(rows);
    expect(result).toEqual([]);
  });
});
