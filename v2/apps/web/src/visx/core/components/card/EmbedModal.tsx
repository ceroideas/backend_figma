import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '@core/theme';
import { generateEmbedCode } from '@core/export';
import type { ExportRow } from '../../types/chart';

interface EmbedModalProps {
  isOpen: boolean;
  onClose: () => void;
  chartType: string;
  title: string;
  getData?: () => ExportRow[];
}

export function EmbedModal({ isOpen, onClose, chartType, title, getData }: EmbedModalProps) {
  const { tokens } = useTheme();
  const [copied, setCopied] = useState(false);
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(400);
  const [dataUrl, setDataUrl] = useState('');
  const [includeData, setIncludeData] = useState(false);

  if (!isOpen) return null;

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

  // Build inline data JSON from current chart data
  let inlineDataJson: string | undefined;
  if (includeData && getData) {
    try {
      const rows = getData();
      if (rows.length > 0) {
        inlineDataJson = JSON.stringify(rows);
      }
    } catch {
      // Ignore — no inline data
    }
  }

  const code = generateEmbedCode(chartType, baseUrl, width, height, dataUrl || undefined, inlineDataJson);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputStyle: React.CSSProperties = {
    display: 'block',
    width: 80,
    marginTop: 4,
    padding: '6px 10px',
    background: tokens.colors.surfaceAlt,
    border: `1px solid ${tokens.colors.border}`,
    borderRadius: tokens.radii.sm,
    color: tokens.colors.textPrimary,
    fontFamily: tokens.fonts.mono,
    fontSize: 12,
    outline: 'none',
  };

  const modal = (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: tokens.zIndex.overlay,
        background: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: tokens.colors.surface,
          border: `1px solid ${tokens.colors.border}`,
          borderRadius: tokens.radii.lg,
          padding: 24,
          maxWidth: 560,
          width: '100%',
          boxShadow: tokens.shadows.modal,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3
            style={{
              color: tokens.colors.textPrimary,
              fontSize: 16,
              fontWeight: 600,
              fontFamily: tokens.fonts.ui,
            }}
          >
            Embed {title}
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: tokens.colors.textMuted,
              cursor: 'pointer',
              fontSize: 18,
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <label style={{ color: tokens.colors.textSecondary, fontSize: 13 }}>
            Width
            <input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))} style={inputStyle} />
          </label>
          <label style={{ color: tokens.colors.textSecondary, fontSize: 13 }}>
            Height
            <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} style={inputStyle} />
          </label>
        </div>

        {/* Include data toggle */}
        {getData && (
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: tokens.colors.textSecondary,
                fontSize: 13,
                fontFamily: tokens.fonts.ui,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={includeData}
                onChange={(e) => {
                  setIncludeData(e.target.checked);
                  if (e.target.checked) setDataUrl('');
                }}
                style={{ accentColor: tokens.colors.series.blue }}
              />
              Include chart data in embed
            </label>
            <p style={{
              color: tokens.colors.textMuted,
              fontSize: 11,
              fontFamily: tokens.fonts.ui,
              marginTop: 4,
              lineHeight: 1.5,
            }}>
              Embeds the current data as base64 JSON directly in the iframe URL — no external server needed
            </p>
          </div>
        )}

        {/* Data URL input — only show when not including inline data */}
        {!includeData && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ color: tokens.colors.textSecondary, fontSize: 13 }}>
              Data URL (optional)
              <input
                type="url"
                value={dataUrl}
                onChange={(e) => setDataUrl(e.target.value)}
                placeholder="https://example.com/data.json"
                style={{
                  ...inputStyle,
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              />
            </label>
            <p style={{
              color: tokens.colors.textMuted,
              fontSize: 11,
              fontFamily: tokens.fonts.mono,
              marginTop: 4,
              lineHeight: 1.5,
            }}>
              JSON format: [{'{'} "label": "Q1", "value": 100 {'}'}, ...] — URL must support CORS
            </p>
          </div>
        )}

        <pre
          style={{
            background: tokens.colors.surfaceAlt,
            border: `1px solid ${tokens.colors.border}`,
            borderRadius: tokens.radii.md,
            padding: 14,
            fontSize: 12,
            fontFamily: tokens.fonts.mono,
            color: tokens.colors.series.blue,
            overflowX: 'auto',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all',
            maxHeight: 200,
          }}
        >
          {code}
        </pre>

        <button
          onClick={handleCopy}
          style={{
            marginTop: 12,
            padding: '8px 20px',
            background: copied ? tokens.colors.series.emerald : tokens.colors.series.blue,
            color: '#fff',
            border: 'none',
            borderRadius: tokens.radii.sm,
            cursor: 'pointer',
            fontSize: 13,
            fontFamily: tokens.fonts.ui,
            fontWeight: 500,
            transition: 'background 0.2s',
          }}
        >
          {copied ? 'Copied!' : 'Copy to clipboard'}
        </button>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
}
