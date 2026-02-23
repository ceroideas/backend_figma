import React from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { withAlpha } from '../../theme/tokens';
import type { ExportRow } from '../../types/chart';

export interface DataTableSection {
  label: string;
  data: ExportRow[];
}

interface DataTableOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  data: ExportRow[];
  title: string;
  sections?: DataTableSection[];
}

function TableBlock({ data, zebraOffset = 0 }: { data: ExportRow[]; zebraOffset?: number }) {
  const { tokens } = useTheme();
  if (data.length === 0) return null;
  const headers = Object.keys(data[0]);

  return (
    <table
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: 11,
        fontFamily: tokens.fonts.mono,
      }}
    >
      <thead>
        <tr>
          {headers.map((h) => (
            <th
              key={h}
              style={{
                padding: '8px 10px',
                textAlign: 'left',
                color: tokens.colors.textSecondary,
                borderBottom: `2px solid ${tokens.colors.border}`,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                background: tokens.colors.surface,
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => {
          const isLastRow = i === data.length - 1;
          const isBoldRow = isLastRow && String(row[headers[0]]) === 'Net';
          return (
            <tr
              key={i}
              style={{
                background: (i + zebraOffset) % 2 === 0 ? 'transparent' : tokens.colors.surfaceAlt,
              }}
            >
              {headers.map((h) => (
                <td
                  key={h}
                  style={{
                    padding: '6px 10px',
                    color: tokens.colors.textSecondary,
                    whiteSpace: 'nowrap',
                    fontWeight: isBoldRow ? 700 : 400,
                  }}
                >
                  {row[h] == null ? '' : typeof row[h] === 'object' ? JSON.stringify(row[h]) : String(row[h])}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function DataTableOverlay({ isOpen, onClose, data, title, sections }: DataTableOverlayProps) {
  const { tokens } = useTheme();
  if (!isOpen) return null;
  const hasSections = sections && sections.length > 0;
  if (!hasSections && data.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: withAlpha(tokens.colors.surface, 0.97),
        backdropFilter: 'blur(4px)',
        borderRadius: tokens.radii.lg,
        zIndex: tokens.zIndex.controls,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 16px',
          borderBottom: `1px solid ${tokens.colors.border}`,
        }}
      >
        <span
          style={{
            color: tokens.colors.textPrimary,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {title} — Data
        </span>
        <button
          onClick={onClose}
          style={{
            background: tokens.colors.surfaceHover,
            border: `1px solid ${tokens.colors.border}`,
            color: tokens.colors.textSecondary,
            cursor: 'pointer',
            fontSize: 12,
            borderRadius: tokens.radii.sm,
            padding: '3px 10px',
            fontFamily: tokens.fonts.ui,
          }}
        >
          Close
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '0 4px 4px' }}>
        {hasSections ? (
          sections.map((section, si) => (
            <div key={si}>
              <div
                style={{
                  padding: '10px 10px 4px',
                  fontSize: 11,
                  fontWeight: 700,
                  color: tokens.colors.textPrimary,
                  fontFamily: tokens.fonts.ui,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  borderBottom: `1px solid ${tokens.colors.border}`,
                  background: tokens.colors.surfaceAlt,
                  marginTop: si > 0 ? 12 : 0,
                }}
              >
                {section.label}
              </div>
              <TableBlock data={section.data} />
            </div>
          ))
        ) : (
          <TableBlock data={data} />
        )}
      </div>
    </div>
  );
}
