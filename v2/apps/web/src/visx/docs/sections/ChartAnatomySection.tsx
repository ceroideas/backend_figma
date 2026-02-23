import React, { useState } from 'react';
import { CHART_FILE_MAP, LAYERS } from '../docs.data';
import { ComponentAuditSection } from './ComponentAuditSection';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, codeBlockStyle, badgeStyle, expandPanelStyle } from '../docs.styles';

export function ChartAnatomySection({
  selectedChart,
  onSelectChart,
  expandedFile,
  onToggleFile,
  chartList,
}: {
  selectedChart: string;
  onSelectChart: (id: string) => void;
  expandedFile: string | null;
  onToggleFile: (ext: string) => void;
  chartList: { id: string; folderName: string; title: string }[];
}) {
  const selected = chartList.find(c => c.id === selectedChart);
  const folderName = selected?.folderName ?? 'BarChart';

  const files = Object.entries(CHART_FILE_MAP).map(([ext, info]) => ({
    ext,
    filename: `${folderName}${ext}`,
    layer: info.layer,
    color: info.layerColor,
  }));

  // Add schema (uses lowercase convention)
  const schemaName = selectedChart.replace(/([a-z])([A-Z])/g, '$1').toLowerCase();
  files.push({
    ext: '.schema.ts',
    filename: `${schemaName}.schema.ts`,
    layer: 'Schema',
    color: '#7e6bae',
  });

  return (
    <section style={{ marginBottom: ds.sectionGap }}>
      <SectionHeader number={2} title="Chart Anatomy Explorer" />

      {/* Chart picker */}
      <div style={{ marginBottom: 24 }}>
        <select
          value={selectedChart}
          onChange={(e) => onSelectChart(e.target.value)}
          style={{
            width: '100%', maxWidth: 380, padding: '10px 14px',
            background: ds.surface, border: `1px solid ${ds.border}`,
            borderRadius: 8, color: ds.text,
            fontFamily: ds.fontBody, fontSize: 14,
            cursor: 'pointer', outline: 'none',
            appearance: 'none',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 5l3 3 3-3' stroke='%238b8b9a' fill='none' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 12px center',
          }}
        >
          {chartList.map(c => (
            <option key={c.id} value={c.id}>{c.folderName} — {c.title}</option>
          ))}
        </select>
      </div>

      {/* File tree */}
      <div style={{
        ...cardStyle(false), padding: 0, overflow: 'hidden',
      }}>
        <div style={{
          padding: '14px 20px',
          borderBottom: `1px solid ${ds.border}`,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{ fontSize: 14, color: ds.textDim }}>{'\u{1F4C1}'}</span>
          <span style={{
            fontFamily: ds.fontCode, fontSize: 13, fontWeight: 600, color: ds.text,
          }}>
            {folderName}/
          </span>
        </div>

        {files.map((f, idx) => {
          const open = expandedFile === f.ext;
          const codeSnippet = LAYERS.find(l => l.id === f.layer.toLowerCase())?.code ?? '';
          return (
            <div key={f.ext}>
              <div
                onClick={() => onToggleFile(f.ext)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 20px 12px 36px',
                  borderBottom: idx < files.length - 1 ? `1px solid ${ds.border}` : 'none',
                  cursor: 'pointer',
                  background: open ? ds.surfaceActive : 'transparent',
                  transition: `background ${ds.transition.fast}`,
                }}
              >
                <span style={{ color: ds.textDim, fontSize: 12 }}>
                  {idx < files.length - 1 ? '\u251C\u2500\u2500' : '\u2514\u2500\u2500'}
                </span>
                <span style={{
                  fontFamily: ds.fontCode, fontSize: 13, color: ds.text, flex: 1,
                }}>
                  {f.filename}
                </span>
                <span style={badgeStyle(f.color)}>{f.layer}</span>
                <ChevronIcon open={open} />
              </div>

              <div style={expandPanelStyle(open)}>
                {codeSnippet ? (
                  <div style={{ padding: '0 20px 16px 56px' }}>
                    <pre style={{ ...codeBlockStyle, marginTop: 8 }}>{codeSnippet}</pre>
                    <p style={{ fontSize: 11, color: ds.textDim, marginTop: 8, fontStyle: 'italic' }}>
                      Showing representative BarChart example code
                    </p>
                  </div>
                ) : (
                  <div style={{ padding: '12px 20px 16px 56px' }}>
                    <p style={{ fontSize: 13, color: ds.textMuted }}>
                      Schema file — see Section 1 &rarr; Schema layer for code example.
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Per-chart audit report card — integrated below the file tree */}
      <ComponentAuditSection
        selectedChart={folderName}
        onSelectChart={() => {/* selection driven by the picker above */}}
      />
    </section>
  );
}
