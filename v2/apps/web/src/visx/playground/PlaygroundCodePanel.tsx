import React, { useState, useMemo } from 'react';
import { useTheme } from '@core/theme';
import type { ChartType } from '@core/types/chart';
import type { ChartSchema, OverrideMap } from './playground.types';
import { generateCode } from './codegen';

interface PlaygroundCodePanelProps {
  chartType: ChartType;
  styleOverrides: OverrideMap;
  schema: ChartSchema;
}

export function PlaygroundCodePanel({ chartType, styleOverrides, schema }: PlaygroundCodePanelProps) {
  const { tokens } = useTheme();
  const [copied, setCopied] = useState(false);

  const code = useMemo(
    () => generateCode(chartType, styleOverrides, schema),
    [chartType, styleOverrides, schema],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            fontFamily: tokens.fonts.ui,
            color: tokens.colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Generated Code
        </span>
        <button
          onClick={handleCopy}
          style={{
            background: copied ? tokens.colors.positive : 'none',
            border: `1px solid ${copied ? tokens.colors.positive : tokens.colors.border}`,
            borderRadius: tokens.radii.sm,
            padding: '4px 10px',
            cursor: 'pointer',
            fontSize: 11,
            fontFamily: tokens.fonts.ui,
            color: copied ? '#fff' : tokens.colors.textSecondary,
            transition: 'all 0.15s',
          }}
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre
        style={{
          flex: 1,
          margin: 0,
          padding: 12,
          background: tokens.colors.bg,
          border: `1px solid ${tokens.colors.borderLight}`,
          borderRadius: tokens.radii.sm,
          overflow: 'auto',
          fontSize: 11,
          fontFamily: tokens.fonts.mono,
          color: tokens.colors.textPrimary,
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {code}
      </pre>
    </div>
  );
}
