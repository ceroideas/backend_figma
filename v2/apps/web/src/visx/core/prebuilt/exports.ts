/**
 * Named convenience exports — one component per XlChartType.
 * Each is a thin wrapper around <XlChart type={...} />.
 */
import React from 'react';
import { XlChart } from './XlChart';
import type { XlChartProps, XlChartType } from './types';

type OmitType = Omit<XlChartProps, 'type'>;

function make(type: XlChartType) {
  const Wrapper = (props: OmitType) => React.createElement(XlChart, { ...props, type });
  Wrapper.displayName = type.charAt(0).toUpperCase() + type.slice(1);
  return Wrapper;
}

// Bar/Column (12)
export const XlColumnClustered = make('xlColumnClustered');
export const XlColumnStacked = make('xlColumnStacked');
export const XlColumnStacked100 = make('xlColumnStacked100');
export const XlColumnClusteredEx = make('xlColumnClusteredEx');
export const XlColumnStackedEx = make('xlColumnStackedEx');
export const XlColumnStacked100Ex = make('xlColumnStacked100Ex');
export const XlBarClustered = make('xlBarClustered');
export const XlBarStacked = make('xlBarStacked');
export const XlBarStacked100 = make('xlBarStacked100');
export const XlBarClusteredEx = make('xlBarClusteredEx');
export const XlBarStackedEx = make('xlBarStackedEx');
export const XlBarStacked100Ex = make('xlBarStacked100Ex');

// Line (10)
export const XlLine = make('xlLine');
export const XlLineMarkers = make('xlLineMarkers');
export const XlLineStacked = make('xlLineStacked');
export const XlLineMarkersStacked = make('xlLineMarkersStacked');
export const XlLineStacked100 = make('xlLineStacked100');
export const XlLineMarkersStacked100 = make('xlLineMarkersStacked100');
export const XlLineEx = make('xlLineEx');
export const XlLineStackedEx = make('xlLineStackedEx');
export const XlLineStacked100Ex = make('xlLineStacked100Ex');
export const XlLineMarkersStackedEx = make('xlLineMarkersStackedEx');

// Area (6)
export const XlArea = make('xlArea');
export const XlAreaStacked = make('xlAreaStacked');
export const XlAreaStacked100 = make('xlAreaStacked100');
export const XlAreaEx = make('xlAreaEx');
export const XlAreaStackedEx = make('xlAreaStackedEx');
export const XlAreaStacked100Ex = make('xlAreaStacked100Ex');

// Pie/Doughnut (8)
export const XlPie = make('xlPie');
export const XlPieExploded = make('xlPieExploded');
export const XlPieEx = make('xlPieEx');
export const XlPieOfPie = make('xlPieOfPie');
export const XlBarOfPie = make('xlBarOfPie');
export const XlDoughnut = make('xlDoughnut');
export const XlDoughnutExploded = make('xlDoughnutExploded');
export const XlDoughnutEx = make('xlDoughnutEx');

// Scatter/Bubble (8)
export const XlXYScatter = make('xlXYScatter');
export const XlXYScatterLines = make('xlXYScatterLines');
export const XlXYScatterLinesNoMarkers = make('xlXYScatterLinesNoMarkers');
export const XlXYScatterSmooth = make('xlXYScatterSmooth');
export const XlXYScatterSmoothNoMarkers = make('xlXYScatterSmoothNoMarkers');
export const XlXYScatterEx = make('xlXYScatterEx');
export const XlBubble = make('xlBubble');
export const XlBubbleEx = make('xlBubbleEx');

// Stock (4)
export const XlStockHLC = make('xlStockHLC');
export const XlStockOHLC = make('xlStockOHLC');
export const XlStockVHLC = make('xlStockVHLC');
export const XlStockVOHLC = make('xlStockVOHLC');

// Combo (4)
export const XlCombo = make('xlCombo');
export const XlComboColumnClusteredLine = make('xlComboColumnClusteredLine');
export const XlComboColumnClusteredLineSecondaryAxis = make('xlComboColumnClusteredLineSecondaryAxis');
export const XlComboAreaStackedColumnClustered = make('xlComboAreaStackedColumnClustered');

// Statistical (3)
export const XlBoxwhisker = make('xlBoxwhisker');
export const XlHistogram = make('xlHistogram');
export const XlPareto = make('xlPareto');

// Misc (5)
export const XlRadar = make('xlRadar');
export const XlTreemap = make('xlTreemap');
export const XlSunburst = make('xlSunburst');
export const XlWaterfall = make('xlWaterfall');
export const XlFunnel = make('xlFunnel');
