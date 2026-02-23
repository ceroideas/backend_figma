/**
 * Export Service Metadata — human-written descriptions for each
 * export/import format. Companion to the actual export functions.
 */

export interface ExportFormatMeta {
  id: string;
  name: string;
  color: string;
  desc: string;
  file: string;
  signature: string;
  example: string;
}

export const EXPORT_FORMAT_META: ExportFormatMeta[] = [
  {
    id: 'png',
    name: 'PNG / JPEG',
    color: '#4a93b6',
    desc: 'Rasterize SVG to canvas with optional header bar (title + subtitle). Supports 2x DPI for retina.',
    file: 'src/lib/exportPng.ts',
    signature: 'exportPng(svg, filename, scale?, format?, header?)',
    example: `import { exportPng } from './lib/exportPng';

// Basic export
await exportPng(svgRef.current, 'my-chart');

// High-res with header
await exportPng(svgRef.current, 'report-chart', 2, 'png', {
  title: 'Revenue by Quarter',
  subtitle: 'FY2024 \u2014 All regions',
  accentColor: '#e3120b',
  backgroundColor: '#ffffff',
});`,
  },
  {
    id: 'svg',
    name: 'SVG',
    color: '#3a9a6e',
    desc: 'Export SVG with all computed styles inlined for stand-alone rendering. Optional header bar.',
    file: 'src/lib/exportSvg.ts',
    signature: 'exportSvg(svg, filename, header?)',
    example: `import { exportSvg } from './lib/exportSvg';

exportSvg(svgRef.current, 'my-chart', {
  title: 'Revenue by Quarter',
  subtitle: 'FY2024',
});`,
  },
  {
    id: 'csv',
    name: 'CSV',
    color: '#d4a340',
    desc: 'Export chart data as comma-separated values with automatic comma escaping.',
    file: 'src/lib/exportCsv.ts',
    signature: 'exportCsv(data, filename)',
    example: `import { exportCsv } from './lib/exportCsv';

const rows = toExportRows(); // from chart's .data.ts
exportCsv(rows, 'chart-data');`,
  },
  {
    id: 'json',
    name: 'JSON',
    color: '#7e6bae',
    desc: 'Export chart data as formatted JSON. Useful for API integration.',
    file: 'src/lib/exportJson.ts',
    signature: 'exportJson(data, filename)',
    example: `import { exportJson } from './lib/exportJson';

exportJson(toExportRows(), 'chart-data');`,
  },
  {
    id: 'xls',
    name: 'Excel (XLSX)',
    color: '#014d64',
    desc: 'Export chart data as an Excel spreadsheet using the xlsx library.',
    file: 'src/lib/exportXls.ts',
    signature: 'exportXls(data, filename)',
    example: `import { exportXls } from './lib/exportXls';

exportXls(toExportRows(), 'chart-data');`,
  },
];
