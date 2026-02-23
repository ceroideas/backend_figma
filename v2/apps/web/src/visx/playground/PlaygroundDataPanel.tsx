import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { useTheme } from '@core/theme';
import type { ExportRow } from '@core/types/chart';

interface PlaygroundDataPanelProps {
  getData: () => ExportRow[];
  title: string;
  onDataChange?: (data: ExportRow[] | null) => void;
}

export function PlaygroundDataPanel({ getData, title, onDataChange }: PlaygroundDataPanelProps) {
  const { tokens } = useTheme();
  const [copied, setCopied] = useState(false);

  const defaultJson = useMemo(() => {
    const data = getData();
    return JSON.stringify(data, null, 2);
  }, [getData]);

  const [editText, setEditText] = useState(defaultJson);
  const [validationStatus, setValidationStatus] = useState<'valid' | 'invalid' | 'default'>('default');
  const [errorMsg, setErrorMsg] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Reset edit text when default data changes
  useEffect(() => {
    setEditText(defaultJson);
    setValidationStatus('default');
    setErrorMsg('');
  }, [defaultJson]);

  const handleTextChange = useCallback((text: string) => {
    setEditText(text);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      try {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
          setValidationStatus('invalid');
          setErrorMsg('JSON must be an array of objects');
          return;
        }
        if (parsed.length === 0 || typeof parsed[0] !== 'object' || parsed[0] === null) {
          setValidationStatus('invalid');
          setErrorMsg('Array must contain row objects');
          return;
        }
        setValidationStatus('valid');
        setErrorMsg('');
        onDataChange?.(parsed as ExportRow[]);
      } catch (e) {
        setValidationStatus('invalid');
        setErrorMsg(e instanceof Error ? e.message : 'Invalid JSON');
      }
    }, 500);
  }, [onDataChange]);

  const handleReset = useCallback(() => {
    setEditText(defaultJson);
    setValidationStatus('default');
    setErrorMsg('');
    onDataChange?.(null);
  }, [defaultJson, onDataChange]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = editText;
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
          marginBottom: 8,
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
          Chart Data
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          {validationStatus !== 'default' && (
            <button
              onClick={handleReset}
              style={{
                background: 'none',
                border: `1px solid ${tokens.colors.border}`,
                borderRadius: tokens.radii.sm,
                padding: '4px 10px',
                cursor: 'pointer',
                fontSize: 11,
                fontFamily: tokens.fonts.ui,
                color: tokens.colors.textSecondary,
              }}
            >
              Reset
            </button>
          )}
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
      </div>

      {/* Validation status */}
      {validationStatus !== 'default' && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 8,
            fontSize: 11,
            fontFamily: tokens.fonts.ui,
          }}
        >
          {validationStatus === 'valid' ? (
            <>
              <svg width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="6" fill={tokens.colors.positive} opacity="0.15" />
                <path d="M4 7L6 9L10 5" stroke={tokens.colors.positive} fill="none" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span style={{ color: tokens.colors.positive }}>Valid data applied</span>
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="6" fill={tokens.colors.negative} opacity="0.15" />
                <path d="M5 5L9 9M9 5L5 9" stroke={tokens.colors.negative} fill="none" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span style={{ color: tokens.colors.negative }}>{errorMsg}</span>
            </>
          )}
        </div>
      )}

      <textarea
        value={editText}
        onChange={(e) => handleTextChange(e.target.value)}
        spellCheck={false}
        style={{
          flex: 1,
          margin: 0,
          padding: 12,
          background: tokens.colors.bg,
          border: `1px solid ${
            validationStatus === 'valid'
              ? tokens.colors.positive
              : validationStatus === 'invalid'
                ? tokens.colors.negative
                : tokens.colors.borderLight
          }`,
          borderRadius: tokens.radii.sm,
          overflow: 'auto',
          fontSize: 11,
          fontFamily: tokens.fonts.mono,
          color: tokens.colors.textPrimary,
          lineHeight: 1.6,
          whiteSpace: 'pre',
          resize: 'none',
          outline: 'none',
          transition: 'border-color 0.15s',
        }}
      />
    </div>
  );
}
