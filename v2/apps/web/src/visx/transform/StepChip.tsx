import React from 'react';
import type { TransformStep } from '@core/data';
import { STEP_TYPE_INFO } from './stepDescriptions';

function stepLabel(step: TransformStep): string {
  switch (step.type) {
    case 'groupBy': {
      const s = step.spec;
      const aggStr = Object.entries(s.aggregations).map(([k, fn]) => `${fn}(${k})`).join(', ');
      return `Group by ${s.keys.join(', ')}${aggStr ? ' \u2192 ' + aggStr : ''}`;
    }
    case 'pivot':
      return `Pivot ${step.spec.rowKey} \u00d7 ${step.spec.colKey}`;
    case 'unpivot':
      return `Unpivot \u2192 ${step.spec.nameColumn || 'series'}`;
    case 'sort':
      return `Sort ${step.spec.map(x => `${x.key} ${x.direction === 'desc' ? '\u2193' : '\u2191'}`).join(', ')}`;
    case 'filter':
      return `Filter ${step.spec.map(x => `${x.key} ${x.op} ${x.value ?? ''}`).join(', ')}`;
    case 'window':
      return step.spec.map(x => `${x.fn} \u2192 ${x.outputKey}`).join(', ');
    case 'topN':
      return `Top ${step.spec.n} by ${step.spec.key}`;
    case 'bin':
      return `Bin ${step.spec.key} \u2192 ${step.spec.bins} bins`;
    case 'fillGaps':
      return `Fill gaps (${step.spec.method})`;
    default:
      return (step as { type: string }).type;
  }
}

interface Props {
  step: TransformStep;
  index: number;
  totalSteps: number;
  rowCount?: number;
  onRemove: () => void;
  onEdit: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  tokens: Record<string, any>;
}

export function StepChip({ step, index, totalSteps, rowCount, onRemove, onEdit, onMoveUp, onMoveDown, tokens }: Props) {
  const info = STEP_TYPE_INFO.find(s => s.type === step.type);
  const font = tokens.fonts?.ui || 'Inter, sans-serif';

  const iconBtnStyle: React.CSSProperties = {
    background: 'none', border: 'none', cursor: 'pointer', padding: '0 1px',
    fontSize: 12, lineHeight: 1, color: tokens.colors?.textMuted || '#888',
    fontFamily: font, opacity: 0.6,
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '5px 8px', fontSize: 12, fontFamily: font,
      background: `${tokens.colors?.series?.blue || '#014d64'}08`,
      border: `1px solid ${tokens.colors?.series?.blue || '#014d64'}25`,
      borderRadius: 2,
    }}>
      {/* Step number + icon */}
      <span style={{ fontSize: 10, fontWeight: 700, color: tokens.colors?.series?.blue || '#014d64', textTransform: 'uppercase', minWidth: 14 }}>
        {info?.icon ?? (index + 1)}
      </span>

      {/* Label */}
      <span style={{
        flex: 1, color: tokens.colors?.textPrimary || '#1a1a1a', fontWeight: 500,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {stepLabel(step)}
      </span>

      {/* Row count badge */}
      {rowCount != null && (
        <span style={{
          fontSize: 9, fontWeight: 600, padding: '1px 5px', borderRadius: 2,
          background: `${tokens.colors?.series?.blue || '#014d64'}12`,
          color: tokens.colors?.series?.blue || '#014d64',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {rowCount}
        </span>
      )}

      {/* Reorder buttons */}
      <span style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        <button
          onClick={onMoveUp}
          disabled={index === 0}
          style={{ ...iconBtnStyle, opacity: index === 0 ? 0.2 : 0.6 }}
          title="Move up"
        >
          &#9650;
        </button>
        <button
          onClick={onMoveDown}
          disabled={index === totalSteps - 1}
          style={{ ...iconBtnStyle, opacity: index === totalSteps - 1 ? 0.2 : 0.6 }}
          title="Move down"
        >
          &#9660;
        </button>
      </span>

      {/* Edit */}
      <button onClick={onEdit} style={iconBtnStyle} title="Edit step">
        &#9998;
      </button>

      {/* Remove */}
      <button onClick={onRemove} style={{ ...iconBtnStyle, fontSize: 14 }} title="Remove step">
        &times;
      </button>
    </div>
  );
}
