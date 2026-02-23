import { tokens } from '../../theme/tokens';

export const annotationStyles = {
  defaultColor: tokens.colors.series.blue,
  defaultOpacity: 0.85,

  point: {
    markerSize: 8,
    strokeWidth: 2,
    stroke: tokens.colors.surface,
  },

  line: {
    strokeWidth: 1.5,
    strokeDasharray: '6,4',
  },

  range: {
    fillOpacity: 0.12,
  },

  callout: {
    fontSize: 12,
    titleFontSize: 12,
    subtitleFontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
    bgColor: tokens.colors.surface,
    borderColor: tokens.colors.border,
    borderRadius: 6,
    padding: { x: 10, y: 6 },
    connectorWidth: 1,
    connectorDash: '4,3',
    shadow: '0 1px 4px rgba(0,0,0,0.08)',
  },

  shape: {
    fillOpacity: 0.1,
    strokeWidth: 1.5,
    strokeDasharray: '4,3',
  },

  label: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
    fill: tokens.colors.textPrimary,
    bgPadding: { x: 6, y: 3 },
    bgColor: 'rgba(255,255,255,0.92)',
    bgRadius: 4,
  },

  selection: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 1.5,
    strokeDasharray: '4,3',
    handleSize: 6,
  },
} as const;
