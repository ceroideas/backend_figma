import React from 'react';
import type { Row } from './InputZone';

export function DataTable({ rows, tokens }: { rows: Row[]; tokens: Record<string, any> }) {
  const MAX_VISIBLE = 100;
  const display = rows.slice(0, MAX_VISIBLE);
  const cols = display.length > 0 ? Object.keys(display[0]) : [];

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: tokens.fonts?.ui || 'Inter, sans-serif' }}>
        <thead>
          <tr style={{
            position: 'sticky', top: 0, zIndex: 1,
            background: tokens.colors?.surfaceAlt || tokens.colors?.surface || '#fff',
            borderBottom: `2px solid ${tokens.colors?.border || '#e0e0e0'}`,
          }}>
            {cols.map(col => (
              <th key={col} style={{
                padding: '8px 12px', textAlign: 'left', fontWeight: 600,
                color: tokens.colors?.textSecondary || '#4a4a4a', fontSize: 10,
                textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap',
              }}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {display.map((row, ri) => (
            <tr key={ri} style={{ borderBottom: `1px solid ${tokens.colors?.borderLight || tokens.colors?.border || '#e0e0e0'}` }}>
              {cols.map(col => (
                <td key={col} style={{
                  padding: '5px 12px', color: tokens.colors?.textPrimary || '#1a1a1a',
                  whiteSpace: 'nowrap', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {typeof row[col] === 'number'
                    ? (Number.isInteger(row[col]) ? row[col] : (row[col] as number).toFixed(2))
                    : String(row[col] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > MAX_VISIBLE && (
        <div style={{
          padding: '8px 12px', fontSize: 11, color: tokens.colors?.textMuted || '#888',
          fontFamily: tokens.fonts?.ui || 'Inter, sans-serif', borderTop: `1px solid ${tokens.colors?.border || '#e0e0e0'}`,
        }}>
          Showing {MAX_VISIBLE} of {rows.length} rows
        </div>
      )}
    </div>
  );
}
