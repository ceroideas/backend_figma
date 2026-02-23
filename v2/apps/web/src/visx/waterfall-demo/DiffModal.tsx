import React, { useMemo, useState } from 'react';
import { useTheme } from '@core/theme';
import { withAlpha } from '@core/theme/tokens';
import { computeDiff } from './diffUtils';
import type { DiffResult } from './diffUtils';

interface DiffModalProps {
  currentRows: Record<string, unknown>[];
  uploadedRows: Record<string, unknown>[];
  pkColumns: string[];
  tableName: string;
  onConfirm: (changes: {
    modified: Record<string, unknown>[];
    added: Record<string, unknown>[];
    deleted: Record<string, unknown>[];
  }) => void;
  onCancel: () => void;
}

function snakeToTitle(s: string): string {
  return s
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function DiffModal({
  currentRows,
  uploadedRows,
  pkColumns,
  tableName,
  onConfirm,
  onCancel,
}: DiffModalProps) {
  const { tokens } = useTheme();
  const [submitting, setSubmitting] = useState(false);

  const diff: DiffResult = useMemo(
    () => computeDiff(currentRows, uploadedRows, pkColumns),
    [currentRows, uploadedRows, pkColumns],
  );

  const totalChanges = diff.modified.length + diff.added.length + diff.deleted.length;

  // Get all column names from both datasets
  const allColumns = useMemo(() => {
    const colSet = new Set<string>();
    for (const row of [...currentRows.slice(0, 1), ...uploadedRows.slice(0, 1)]) {
      for (const key of Object.keys(row)) colSet.add(key);
    }
    return Array.from(colSet);
  }, [currentRows, uploadedRows]);

  const handleConfirm = async () => {
    setSubmitting(true);
    await onConfirm({
      modified: diff.modified.map((m) => m.row),
      added: diff.added,
      deleted: diff.deleted,
    });
    setSubmitting(false);
  };

  const thStyle: React.CSSProperties = {
    padding: '4px 8px',
    fontSize: 9,
    fontWeight: 600,
    color: tokens.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    textAlign: 'left',
    borderBottom: `1px solid ${tokens.colors.border}`,
    background: tokens.colors.surfaceAlt,
    position: 'sticky' as const,
    top: 0,
    fontFamily: tokens.fonts.ui,
    whiteSpace: 'nowrap' as const,
  };

  const tdStyle: React.CSSProperties = {
    padding: '4px 8px',
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    borderBottom: `1px solid ${tokens.colors.borderLight}`,
    maxWidth: 200,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  };

  const renderValue = (v: unknown): string => {
    if (v == null) return '';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        fontFamily: tokens.fonts.ui,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        style={{
          background: tokens.colors.surface,
          border: `1px solid ${tokens.colors.border}`,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          width: '90vw',
          maxWidth: 1000,
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '12px 16px',
            borderBottom: `1px solid ${tokens.colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: tokens.colors.textPrimary }}>
              Upload Review: {tableName}
            </div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>
              {currentRows.length} current rows vs {uploadedRows.length} uploaded rows
            </div>
          </div>
          <button
            onClick={onCancel}
            style={{
              padding: '4px 8px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: 16,
              color: tokens.colors.textMuted,
            }}
          >
            x
          </button>
        </div>

        {/* Summary bar */}
        <div
          style={{
            padding: '8px 16px',
            display: 'flex',
            gap: 16,
            fontSize: 11,
            background: tokens.colors.surfaceAlt,
            borderBottom: `1px solid ${tokens.colors.borderLight}`,
          }}
        >
          <span>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                background: tokens.colors.warning,
                marginRight: 4,
              }}
            />
            {diff.modified.length} modified
          </span>
          <span>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                background: tokens.colors.positive,
                marginRight: 4,
              }}
            />
            {diff.added.length} added
          </span>
          <span>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                background: tokens.colors.negative,
                marginRight: 4,
              }}
            />
            {diff.deleted.length} deleted
          </span>
          <span style={{ color: tokens.colors.textMuted }}>
            {diff.unchanged} unchanged
          </span>
        </div>

        {/* Diff table */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          {totalChanges === 0 ? (
            <div
              style={{
                padding: 40,
                textAlign: 'center',
                color: tokens.colors.textMuted,
                fontSize: 12,
              }}
            >
              No changes detected between current data and uploaded file.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, width: 60 }}>Status</th>
                  {allColumns.map((col) => (
                    <th key={col} style={thStyle}>
                      {snakeToTitle(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Modified rows */}
                {diff.modified.map((mod, i) => (
                  <tr
                    key={`mod-${i}`}
                    style={{ background: withAlpha(tokens.colors.warning, 0.06) }}
                  >
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <span
                        style={{
                          fontSize: 8,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: tokens.colors.warning,
                          background: withAlpha(tokens.colors.warning, 0.12),
                          padding: '1px 4px',
                        }}
                      >
                        Modified
                      </span>
                    </td>
                    {allColumns.map((col) => {
                      const change = mod.changes[col];
                      return (
                        <td
                          key={col}
                          style={{
                            ...tdStyle,
                            background: change
                              ? withAlpha(tokens.colors.warning, 0.12)
                              : undefined,
                            color: change
                              ? tokens.colors.textPrimary
                              : tokens.colors.textSecondary,
                            fontWeight: change ? 600 : 400,
                          }}
                          title={
                            change
                              ? `Old: ${renderValue(change.old)} → New: ${renderValue(change.new)}`
                              : undefined
                          }
                        >
                          {renderValue(mod.row[col])}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Added rows */}
                {diff.added.map((row, i) => (
                  <tr
                    key={`add-${i}`}
                    style={{ background: withAlpha(tokens.colors.positive, 0.06) }}
                  >
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <span
                        style={{
                          fontSize: 8,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: tokens.colors.positive,
                          background: withAlpha(tokens.colors.positive, 0.12),
                          padding: '1px 4px',
                        }}
                      >
                        Added
                      </span>
                    </td>
                    {allColumns.map((col) => (
                      <td
                        key={col}
                        style={{
                          ...tdStyle,
                          color: tokens.colors.positive,
                        }}
                      >
                        {renderValue(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}

                {/* Deleted rows */}
                {diff.deleted.map((row, i) => (
                  <tr
                    key={`del-${i}`}
                    style={{ background: withAlpha(tokens.colors.negative, 0.06) }}
                  >
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <span
                        style={{
                          fontSize: 8,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: tokens.colors.negative,
                          background: withAlpha(tokens.colors.negative, 0.12),
                          padding: '1px 4px',
                        }}
                      >
                        Deleted
                      </span>
                    </td>
                    {allColumns.map((col) => (
                      <td
                        key={col}
                        style={{
                          ...tdStyle,
                          color: tokens.colors.negative,
                          textDecoration: 'line-through',
                        }}
                      >
                        {renderValue(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '10px 16px',
            borderTop: `1px solid ${tokens.colors.border}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}
        >
          <button
            onClick={onCancel}
            style={{
              padding: '6px 14px',
              fontSize: 11,
              fontWeight: 500,
              border: `1px solid ${tokens.colors.border}`,
              background: tokens.colors.surface,
              color: tokens.colors.textSecondary,
              cursor: 'pointer',
              fontFamily: tokens.fonts.ui,
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={totalChanges === 0 || submitting}
            style={{
              padding: '6px 14px',
              fontSize: 11,
              fontWeight: 600,
              border: `1px solid ${tokens.colors.accent}`,
              background: tokens.colors.accent,
              color: '#fff',
              cursor: totalChanges === 0 || submitting ? 'default' : 'pointer',
              fontFamily: tokens.fonts.ui,
              opacity: totalChanges === 0 || submitting ? 0.5 : 1,
            }}
          >
            {submitting ? 'Applying...' : `Apply ${totalChanges} change${totalChanges === 1 ? '' : 's'}`}
          </button>
        </div>
      </div>
    </div>
  );
}
