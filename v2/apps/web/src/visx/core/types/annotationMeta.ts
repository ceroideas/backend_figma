/**
 * Annotation Metadata — human-written descriptions and field tables
 * for each annotation type. Sits alongside annotation.ts.
 */

import type { AnnotationType } from './annotation';

export interface AnnotationFieldMeta {
  name: string;
  type: string;
  required: boolean;
  desc: string;
}

export interface AnnotationTypeMeta {
  id: AnnotationType;
  name: string;
  color: string;
  desc: string;
  fields: AnnotationFieldMeta[];
  example: string;
}

export const ANNOTATION_TYPE_META: AnnotationTypeMeta[] = [
  {
    id: 'point',
    name: 'Point',
    color: '#e3120b',
    desc: 'Marker at data coordinates with optional connector line and label.',
    fields: [
      { name: 'x', type: 'string | number', required: true, desc: 'Data-space x value' },
      { name: 'y', type: 'number', required: true, desc: 'Data-space y value' },
      { name: 'marker', type: "'circle' | 'diamond' | 'cross' | 'triangle'", required: false, desc: 'Marker shape' },
      { name: 'markerSize', type: 'number', required: false, desc: 'Marker size in px' },
      { name: 'connector', type: 'boolean', required: false, desc: 'Show connector line to label' },
      { name: 'labelOffset', type: '[number, number]', required: false, desc: 'Label offset [dx, dy] in px' },
    ],
    example: `{
  id: 'peak', type: 'point',
  x: '2024-06', y: 48100,
  label: 'All-time high',
  marker: 'circle', markerSize: 8,
  connector: true, labelOffset: [10, -20],
  color: '#e3120b',
}`,
  },
  {
    id: 'line',
    name: 'Line',
    color: '#014d64',
    desc: 'Reference line (horizontal or vertical) with label.',
    fields: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", required: true, desc: 'Line direction' },
      { name: 'value', type: 'number | string', required: true, desc: 'Data-space value where line is drawn' },
      { name: 'strokeWidth', type: 'number', required: false, desc: 'Line thickness' },
      { name: 'strokeDasharray', type: 'string', required: false, desc: 'Dash pattern' },
    ],
    example: `{
  id: 'target', type: 'line',
  orientation: 'horizontal', value: 35000,
  label: 'Target', color: '#3a9a6e',
  strokeWidth: 1.5, strokeDasharray: '6,4',
}`,
  },
  {
    id: 'range',
    name: 'Range',
    color: '#01a2d9',
    desc: 'Shaded band between two values (horizontal or vertical).',
    fields: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", required: true, desc: 'Band direction' },
      { name: 'from', type: 'number | string', required: true, desc: 'Start value' },
      { name: 'to', type: 'number | string', required: true, desc: 'End value' },
    ],
    example: `{
  id: 'budget-range', type: 'range',
  orientation: 'horizontal',
  from: 30000, to: 40000,
  label: 'Budget zone', color: '#01a2d9',
  opacity: 0.15,
}`,
  },
  {
    id: 'callout',
    name: 'Callout',
    color: '#d4a340',
    desc: 'Rich text box with title and subtitle at data coordinates.',
    fields: [
      { name: 'x', type: 'string | number', required: true, desc: 'Data-space x target' },
      { name: 'y', type: 'number', required: true, desc: 'Data-space y target' },
      { name: 'title', type: 'string', required: false, desc: 'Callout heading' },
      { name: 'subtitle', type: 'string', required: false, desc: 'Callout body text' },
      { name: 'labelOffset', type: '[number, number]', required: false, desc: 'Box offset [dx, dy] in px' },
    ],
    example: `{
  id: 'note', type: 'callout',
  x: 'Q3', y: 12500,
  title: 'Spike in spending',
  subtitle: 'Due to infrastructure upgrade',
  labelOffset: [20, -40], color: '#d4a340',
}`,
  },
  {
    id: 'shape',
    name: 'Shape',
    color: '#7e6bae',
    desc: 'Circle or rectangle overlay at data coordinates.',
    fields: [
      { name: 'shape', type: "'rect' | 'circle'", required: true, desc: 'Shape kind' },
      { name: 'x', type: 'string | number', required: true, desc: 'Data-space x' },
      { name: 'y', type: 'number', required: true, desc: 'Data-space y' },
      { name: 'widthPx', type: 'number', required: false, desc: 'Width in px (rect)' },
      { name: 'heightPx', type: 'number', required: false, desc: 'Height in px (rect)' },
      { name: 'radiusPx', type: 'number', required: false, desc: 'Radius in px (circle)' },
      { name: 'fill', type: 'string', required: false, desc: 'Fill color' },
      { name: 'fillOpacity', type: 'number', required: false, desc: 'Fill opacity (0-1)' },
    ],
    example: `{
  id: 'highlight', type: 'shape',
  shape: 'circle', x: 'Marketing', y: 8200,
  radiusPx: 30, fill: '#7e6bae', fillOpacity: 0.2,
  strokeWidth: 1.5, strokeDasharray: '4,3',
}`,
  },
];

export const ANNOTATION_SHARED_FIELDS = [
  { name: 'id', type: 'string', desc: 'Unique identifier' },
  { name: 'type', type: 'AnnotationType', desc: 'point | line | range | callout | shape' },
  { name: 'label', type: 'string?', desc: 'Text label' },
  { name: 'color', type: 'string?', desc: 'Annotation color (default: #e3120b)' },
  { name: 'visible', type: 'boolean?', desc: 'Toggle visibility (default: true)' },
  { name: 'opacity', type: 'number?', desc: 'Opacity 0-1 (default: 1)' },
  { name: 'animate', type: 'boolean?', desc: 'Enable Framer Motion entrance animation' },
  { name: 'editable', type: 'boolean?', desc: 'Allow drag-to-reposition in editor mode' },
  { name: 'coordSystem', type: 'CoordSystem?', desc: 'cartesian | polar | matrix | hierarchy | pixel' },
];

export const COORD_SYSTEM_META = [
  { name: 'cartesian', desc: 'Standard x/y axes \u2014 used by bar, line, area, scatter charts', color: '#014d64' },
  { name: 'polar', desc: 'Angle + radius \u2014 used by pie, donut, radar, polar area charts', color: '#01a2d9' },
  { name: 'matrix', desc: 'Row/col grid \u2014 used by heatmap, correlation, calendar charts', color: '#d4a340' },
  { name: 'hierarchy', desc: 'Tree positions \u2014 used by treemap, sunburst, pack charts', color: '#3a9a6e' },
  { name: 'pixel', desc: 'Direct pixel coordinates \u2014 escape hatch for custom positioning', color: '#7e6bae' },
];
