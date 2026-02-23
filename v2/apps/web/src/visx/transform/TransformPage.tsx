import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { ThemeProvider, useTheme } from '@core/theme';
import { profileColumns, applyPipeline } from '@core/data';
import type { TransformStep, TransformPipeline } from '@core/data';
import { InputZone, type Row } from './InputZone';
import { DataTable } from './DataTable';
import { ColumnProfilePanel } from './ColumnProfilePanel';
import { PipelinePanel } from './PipelinePanel';
import { Toast, useToast } from './Toast';

function TransformPageInner() {
  const { tokens } = useTheme();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [steps, setSteps] = useState<TransformStep[]>([]);
  const [result, setResult] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast, showToast } = useToast();

  const profiles = useMemo(() => {
    if (!rows || rows.length === 0) return [];
    return profileColumns(rows as Record<string, string | number>[]);
  }, [rows]);

  const columns = useMemo(() => profiles.map(p => p.key), [profiles]);

  // Auto-run pipeline when steps change
  useEffect(() => {
    if (!rows || rows.length === 0 || steps.length === 0) {
      setResult(null);
      setError(null);
      return;
    }
    try {
      const pipeline: TransformPipeline = { steps };
      const out = applyPipeline(rows as Record<string, string | number>[], pipeline);
      setResult(out as Row[]);
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
      setResult(null);
    }
  }, [rows, steps]);

  const displayRows = result ?? rows;

  const handleLoad = useCallback((data: Row[]) => {
    setRows(data);
    setSteps([]);
    setResult(null);
    setError(null);
  }, []);

  const clearAll = useCallback(() => {
    setSteps([]);
    setResult(null);
    setError(null);
  }, []);

  const copyJson = useCallback(() => {
    const data = result ?? rows;
    if (data) {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      showToast('Copied data to clipboard');
    }
  }, [result, rows, showToast]);

  const copyPipeline = useCallback(() => {
    if (steps.length > 0) {
      navigator.clipboard.writeText(JSON.stringify({ steps }, null, 2));
      showToast('Copied pipeline to clipboard');
    }
  }, [steps, showToast]);

  const font = tokens.fonts?.ui || "'Inter', sans-serif";

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: font }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 20px', borderBottom: `1px solid ${tokens.colors?.border || '#e0e0e0'}`,
        background: tokens.colors?.surface || '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: tokens.colors?.textPrimary || '#1a1a1a', letterSpacing: '-0.02em' }}>
            Data Transform
          </span>
          {rows && (
            <span style={{ fontSize: 11, color: tokens.colors?.textMuted || '#888' }}>
              {displayRows?.length ?? 0} rows
              {steps.length > 0 && ` \u00b7 ${steps.length} step${steps.length > 1 ? 's' : ''}`}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {rows && (
            <button
              onClick={() => { setRows(null); setSteps([]); setResult(null); setError(null); }}
              style={{
                padding: '5px 12px', fontSize: 12, fontWeight: 500, fontFamily: font,
                background: 'transparent', color: tokens.colors?.textMuted || '#888',
                border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2, cursor: 'pointer',
              }}
            >
              New Data
            </button>
          )}
          <a
            href="/"
            style={{
              padding: '5px 12px', fontSize: 12, fontWeight: 500, fontFamily: font,
              color: tokens.colors?.textSecondary || '#4a4a4a', textDecoration: 'none',
              border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2,
              display: 'inline-flex', alignItems: 'center', gap: 4,
            }}
          >
            &larr; Back
          </a>
        </div>
      </div>

      {/* Body */}
      {!rows ? (
        <InputZone onLoad={handleLoad} tokens={tokens} />
      ) : (
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left panel: data table */}
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
            borderRight: `1px solid ${tokens.colors?.border || '#e0e0e0'}`,
          }}>
            {error && (
              <div style={{
                padding: '8px 12px', fontSize: 12, fontFamily: font,
                background: `${tokens.colors?.series?.red || '#c15a50'}15`,
                color: tokens.colors?.series?.red || '#c15a50',
                borderBottom: `1px solid ${tokens.colors?.series?.red || '#c15a50'}30`,
              }}>
                Error: {error}
              </div>
            )}
            {displayRows && <DataTable rows={displayRows} tokens={tokens} />}
          </div>

          {/* Right sidebar */}
          <div style={{
            width: 320, flexShrink: 0, overflow: 'auto', display: 'flex', flexDirection: 'column',
            background: tokens.colors?.surface || '#fff',
          }}>
            {/* Column profiles */}
            <ColumnProfilePanel profiles={profiles} tokens={tokens} />

            {/* Pipeline */}
            <PipelinePanel
              rows={rows}
              steps={steps}
              columns={columns}
              onStepsChange={setSteps}
              tokens={tokens}
            />

            {/* Footer actions */}
            <div style={{
              padding: '12px 16px', borderTop: `1px solid ${tokens.colors?.border || '#e0e0e0'}`,
              display: 'flex', gap: 8,
            }}>
              <button
                onClick={copyJson}
                title="Copy result data as JSON"
                style={{
                  flex: 1, padding: '6px 10px', fontSize: 11, fontWeight: 600, fontFamily: font,
                  background: 'transparent', color: tokens.colors?.textSecondary || '#4a4a4a',
                  border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2, cursor: 'pointer',
                }}
              >
                Copy Data
              </button>
              <button
                onClick={copyPipeline}
                title="Copy pipeline definition as JSON"
                disabled={steps.length === 0}
                style={{
                  flex: 1, padding: '6px 10px', fontSize: 11, fontWeight: 600, fontFamily: font,
                  background: 'transparent',
                  color: steps.length > 0 ? tokens.colors?.textSecondary || '#4a4a4a' : tokens.colors?.textMuted || '#888',
                  border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2,
                  cursor: steps.length > 0 ? 'pointer' : 'default',
                  opacity: steps.length > 0 ? 1 : 0.5,
                }}
              >
                Copy Pipeline
              </button>
              <button
                onClick={clearAll}
                disabled={steps.length === 0}
                style={{
                  padding: '6px 10px', fontSize: 11, fontWeight: 600, fontFamily: font,
                  background: 'transparent',
                  color: steps.length > 0 ? tokens.colors?.series?.red || '#c15a50' : tokens.colors?.textMuted || '#888',
                  border: `1px solid ${steps.length > 0 ? (tokens.colors?.series?.red || '#c15a50') + '40' : tokens.colors?.border || '#e0e0e0'}`,
                  borderRadius: 2, cursor: steps.length > 0 ? 'pointer' : 'default',
                  opacity: steps.length > 0 ? 1 : 0.5,
                }}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <Toast message={toast.message} visible={toast.visible} tokens={tokens} />
    </div>
  );
}

export function TransformPage() {
  return (
    <ThemeProvider>
      <TransformPageInner />
    </ThemeProvider>
  );
}
