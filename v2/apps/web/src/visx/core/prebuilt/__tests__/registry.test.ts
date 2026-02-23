import { describe, it, expect } from 'vitest';
import { REGISTRY, XL_CHART_TYPES, getConfig, getRendererName } from '../registry';
import type { XlChartType } from '../types';

describe('Registry', () => {
  it('contains all declared chart types', () => {
    expect(XL_CHART_TYPES.length).toBeGreaterThanOrEqual(50);
  });

  it('every type has a valid config', () => {
    for (const type of XL_CHART_TYPES) {
      const config = getConfig(type);
      expect(config).toBeDefined();
      expect(config.renderer).toBeTruthy();
    }
  });

  it('getRendererName returns one of the known renderers', () => {
    const KNOWN = ['bar', 'line', 'area', 'pie', 'scatter', 'stock', 'combo', 'stat', 'misc'];
    for (const type of XL_CHART_TYPES) {
      expect(KNOWN).toContain(getRendererName(type));
    }
  });

  it('bar types have correct orientation', () => {
    const verticalTypes: XlChartType[] = ['xlColumnClustered', 'xlColumnStacked', 'xlColumnStacked100'];
    const horizontalTypes: XlChartType[] = ['xlBarClustered', 'xlBarStacked', 'xlBarStacked100'];

    for (const t of verticalTypes) {
      const cfg = getConfig(t);
      expect(cfg.renderer).toBe('bar');
      if (cfg.renderer === 'bar') expect(cfg.orientation).toBe('vertical');
    }

    for (const t of horizontalTypes) {
      const cfg = getConfig(t);
      expect(cfg.renderer).toBe('bar');
      if (cfg.renderer === 'bar') expect(cfg.orientation).toBe('horizontal');
    }
  });

  it('Ex variants have zoomable=true', () => {
    const exTypes = XL_CHART_TYPES.filter(t => t.endsWith('Ex'));
    for (const t of exTypes) {
      const cfg = getConfig(t);
      if ('zoomable' in cfg) {
        expect((cfg as { zoomable: boolean }).zoomable).toBe(true);
      }
    }
  });

  it('pie vs doughnut have correct innerRadiusRatio', () => {
    const pieCfg = getConfig('xlPie');
    const doughnutCfg = getConfig('xlDoughnut');
    if (pieCfg.renderer === 'pie') expect(pieCfg.innerRadiusRatio).toBe(0);
    if (doughnutCfg.renderer === 'pie') expect(doughnutCfg.innerRadiusRatio).toBe(0.5);
  });

  it('line marker types have showMarkers=true', () => {
    const markerTypes: XlChartType[] = ['xlLineMarkers', 'xlLineMarkersStacked', 'xlLineMarkersStacked100'];
    for (const t of markerTypes) {
      const cfg = getConfig(t);
      if (cfg.renderer === 'line') expect(cfg.showMarkers).toBe(true);
    }
  });

  it('stock types have correct variant', () => {
    expect(getConfig('xlStockHLC')).toEqual({ renderer: 'stock', variant: 'hlc' });
    expect(getConfig('xlStockOHLC')).toEqual({ renderer: 'stock', variant: 'ohlc' });
    expect(getConfig('xlStockVHLC')).toEqual({ renderer: 'stock', variant: 'vhlc' });
    expect(getConfig('xlStockVOHLC')).toEqual({ renderer: 'stock', variant: 'vohlc' });
  });

  it('registry keys match XL_CHART_TYPES array', () => {
    const registryKeys = Object.keys(REGISTRY).sort();
    const arrayTypes = [...XL_CHART_TYPES].sort();
    expect(registryKeys).toEqual(arrayTypes);
  });
});
