import React from 'react';
import { useTheme } from '@core/theme';
import type { AnnotationType } from '../../types/annotation';

interface AnnotationToolbarProps {
  onSelectType: (type: AnnotationType) => void;
  onClearAll: () => void;
  onDone: () => void;
  activeType: AnnotationType | null;
  annotationCount?: number;
}

const types: { key: AnnotationType; label: string; icon: string }[] = [
  { key: 'point', label: 'Point', icon: '●' },
  { key: 'line', label: 'Line', icon: '─' },
  { key: 'range', label: 'Range', icon: '▬' },
  { key: 'callout', label: 'Callout', icon: '◆' },
  { key: 'shape', label: 'Shape', icon: '□' },
];

export function AnnotationToolbar({
  onSelectType,
  onClearAll,
  onDone,
  activeType,
  annotationCount = 0,
}: AnnotationToolbarProps) {
  const { tokens } = useTheme();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '6px 8px',
        background: tokens.colors.surfaceAlt,
        borderRadius: tokens.radii.sm,
        border: `1px solid ${tokens.colors.borderLight}`,
        flexWrap: 'wrap',
      }}
    >
      {/* Instruction hint */}
      {activeType && (
        <span
          style={{
            fontSize: 11,
            color: tokens.colors.series.blue,
            fontFamily: tokens.fonts.ui,
            fontWeight: 500,
            marginRight: 4,
          }}
        >
          Click chart to place
        </span>
      )}

      {types.map((t) => (
        <button
          key={t.key}
          onClick={() => onSelectType(t.key)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 10px',
            fontSize: 12,
            fontFamily: tokens.fonts.ui,
            fontWeight: activeType === t.key ? 600 : 400,
            color: activeType === t.key ? tokens.colors.surface : tokens.colors.textSecondary,
            background: activeType === t.key ? tokens.colors.series.blue : 'transparent',
            border: `1px solid ${activeType === t.key ? tokens.colors.series.blue : tokens.colors.borderLight}`,
            borderRadius: 4,
            cursor: 'pointer',
            transition: 'all 0.15s',
            lineHeight: 1.2,
          }}
        >
          <span style={{ fontSize: 10 }}>{t.icon}</span>
          {t.label}
        </button>
      ))}

      <div style={{ width: 1, height: 20, background: tokens.colors.borderLight, margin: '0 4px' }} />

      {annotationCount > 0 && (
        <span
          style={{
            fontSize: 11,
            color: tokens.colors.textMuted,
            fontFamily: tokens.fonts.ui,
            marginRight: 2,
          }}
        >
          {annotationCount}
        </span>
      )}

      <button
        onClick={onClearAll}
        style={{
          padding: '4px 10px',
          fontSize: 12,
          fontFamily: tokens.fonts.ui,
          color: annotationCount > 0 ? tokens.colors.textSecondary : tokens.colors.textMuted,
          background: 'transparent',
          border: `1px solid ${tokens.colors.borderLight}`,
          borderRadius: 4,
          cursor: annotationCount > 0 ? 'pointer' : 'default',
          transition: 'all 0.15s',
          opacity: annotationCount > 0 ? 1 : 0.5,
        }}
        disabled={annotationCount === 0}
      >
        Clear all
      </button>

      <button
        onClick={onDone}
        style={{
          padding: '4px 12px',
          fontSize: 12,
          fontFamily: tokens.fonts.ui,
          fontWeight: 600,
          color: tokens.colors.surface,
          background: tokens.colors.series.blue,
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          transition: 'all 0.15s',
        }}
      >
        Done
      </button>
    </div>
  );
}
