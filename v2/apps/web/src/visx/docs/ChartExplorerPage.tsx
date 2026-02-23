import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { getAllCharts } from '@core/registry';
import { ds, cardStyle, badgeStyle, codeBlockStyle } from './docs.styles';
import { DocsShell } from './DocsShell';
import { SectionHeader, ChevronIcon } from './shared';
import { CHART_FILE_MAP, LAYERS } from './docs.data';
import { ComponentAuditSection } from './sections/ComponentAuditSection';

/* ═══════════════════ Data shape categories ═══════════════════ */

const DATA_SHAPES: Record<string, { label: string; color: string; desc: string }> = {
  flat: { label: 'Flat', color: '#4a93b6', desc: 'Array of simple objects — [{ x, y, value }]' },
  hierarchical: { label: 'Hierarchical', color: '#3a9a6e', desc: 'Nested tree/node structure — { name, children: [...] }' },
  matrix: { label: 'Matrix', color: '#cc7a3c', desc: '2D grid of values — row × column' },
  network: { label: 'Network', color: '#b85e80', desc: 'Nodes + links/edges graph data' },
  timeseries: { label: 'Time Series', color: '#014d64', desc: 'Date-indexed sequential data points' },
  categorical: { label: 'Categorical', color: '#7c3aed', desc: 'Grouped by named categories' },
};

function guessDataShape(folder: string): string {
  const lower = folder.toLowerCase();
  if (/treemap|sunburst|icicle|pack|dendrogram/.test(lower)) return 'hierarchical';
  if (/network|chord|sankey|alluvial|arc.?diagram|force/.test(lower)) return 'network';
  if (/heatmap|matrix|correlation|calendar/.test(lower)) return 'matrix';
  if (/candlestick|kagi|renko|horizon|brush|timeline|gantt/.test(lower)) return 'timeseries';
  if (/pie|donut|waffle|funnel|gauge|progress|pyramid|pictogram/.test(lower)) return 'categorical';
  return 'flat';
}

/* ═══════════════════ Chart Explorer Page ═══════════════════ */

export function ChartExplorerPage() {
  const [selectedChart, setSelectedChart] = useState('bar');
  const [expandedFile, setExpandedFile] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const chartList = useMemo(() => {
    return getAllCharts().map(c => ({
      id: c.meta.id,
      folderName: c.folderName,
      title: c.meta.title,
    }));
  }, []);

  const filteredCharts = useMemo(() => {
    if (!searchQuery.trim()) return chartList;
    const q = searchQuery.toLowerCase();
    return chartList.filter(c =>
      c.folderName.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  }, [chartList, searchQuery]);

  const selected = chartList.find(c => c.id === selectedChart);
  const folderName = selected?.folderName ?? 'BarChart';
  const dataShape = guessDataShape(folderName);
  const shapeInfo = DATA_SHAPES[dataShape] ?? DATA_SHAPES.flat;

  const toggle = useCallback(
    (id: string) => setExpandedFile(prev => prev === id ? null : id),
    [],
  );

  const files = useMemo(() => {
    const result = Object.entries(CHART_FILE_MAP).map(([ext, info]) => ({
      ext,
      filename: `${folderName}${ext}`,
      layer: info.layer,
      color: info.layerColor,
    }));
    const schemaName = selectedChart.replace(/([a-z])([A-Z])/g, '$1').toLowerCase();
    result.push({
      ext: '.schema.ts',
      filename: `${schemaName}.schema.ts`,
      layer: 'Schema',
      color: '#7e6bae',
    });
    return result;
  }, [folderName, selectedChart]);

  return (
    <DocsShell activePage="/docs/explorer">
      <SectionHeader number={1} title="Chart Explorer" />

      <p style={{ fontSize: 14, color: ds.textMuted, marginBottom: 28, maxWidth: 640, lineHeight: 1.6 }}>
        Deep-dive into any chart: explore its file structure, audit report card, data shape,
        and jump to playground, embed, or annotation views.
      </p>

      {/* ─── Searchable chart selector ─── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{
          position: 'relative',
          maxWidth: 480,
        }}>
          <input
            type="text"
            placeholder="Search 165 charts…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px 10px 36px',
              background: ds.surface,
              border: `1px solid ${ds.border}`,
              borderRadius: 8,
              color: ds.text,
              fontFamily: ds.fontBody,
              fontSize: 14,
              outline: 'none',
            }}
          />
          <svg
            width={16} height={16} viewBox="0 0 16 16"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          >
            <circle cx={7} cy={7} r={5} fill="none" stroke={ds.textDim} strokeWidth={1.5} />
            <line x1={11} y1={11} x2={14} y2={14} stroke={ds.textDim} strokeWidth={1.5} strokeLinecap="round" />
          </svg>
        </div>

        {/* Chart grid picker */}
        <div style={{
          marginTop: 12,
          maxHeight: 240,
          overflowY: 'auto',
          background: ds.surface,
          border: `1px solid ${ds.border}`,
          borderRadius: ds.cardRadius,
          padding: 8,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 4,
        }}>
          {filteredCharts.map(c => {
            const isActive = c.id === selectedChart;
            return (
              <button
                key={c.id}
                onClick={() => { setSelectedChart(c.id); setSearchQuery(''); }}
                style={{
                  padding: '8px 12px',
                  fontSize: 12,
                  fontFamily: ds.fontCode,
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? ds.accent : ds.text,
                  background: isActive ? ds.accentMuted : 'transparent',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: `all ${ds.transition.fast}`,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap' as const,
                }}
              >
                {c.folderName}
              </button>
            );
          })}
          {filteredCharts.length === 0 && (
            <p style={{ padding: 12, fontSize: 13, color: ds.textDim, gridColumn: '1 / -1' }}>
              No charts match "{searchQuery}"
            </p>
          )}
        </div>
      </div>

      {/* ─── Quick actions bar ─── */}
      <div style={{
        display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24,
      }}>
        {[
          { label: 'Playground', href: `/playground/${folderName}`, icon: '\u{1F3AE}' },
          { label: 'Embed', href: `/embed/${encodeURIComponent(selectedChart)}`, icon: '\u{1F4E6}' },
          { label: 'Annotate', href: `/annotate/${encodeURIComponent(selectedChart)}`, icon: '\u{270F}\u{FE0F}' },
          { label: 'Source', href: `#source-${folderName}`, icon: '\u{1F4C4}' },
        ].map(action => (
          <a
            key={action.label}
            href={action.href}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 500,
              fontFamily: ds.fontCode,
              color: ds.textMuted,
              background: ds.surface,
              border: `1px solid ${ds.border}`,
              borderRadius: 6,
              textDecoration: 'none',
              transition: `all ${ds.transition.fast}`,
            }}
          >
            <span style={{ fontSize: 14 }}>{action.icon}</span>
            {action.label}
          </a>
        ))}
      </div>

      {/* ─── Main content: two-column on wide screens ─── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
        gap: 24,
        alignItems: 'start',
      }}>
        {/* Left: File tree + data shape */}
        <div>
          {/* Data shape badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16,
          }}>
            <span style={{
              ...badgeStyle(shapeInfo.color),
              fontSize: 11,
              padding: '3px 10px',
            }}>
              {shapeInfo.label}
            </span>
            <span style={{ fontSize: 12, color: ds.textMuted }}>
              {shapeInfo.desc}
            </span>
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
                    onClick={() => toggle(f.ext)}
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

                  <div style={{
                    maxHeight: open ? 1200 : 0,
                    opacity: open ? 1 : 0,
                    overflow: 'hidden',
                    transition: `max-height ${ds.transition.expand}, opacity ${ds.transition.normal}`,
                  }}>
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
                          Schema file — see Architecture &rarr; Section 1 for code examples.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Copy import snippet */}
          <div style={{ marginTop: 16 }}>
            <div style={{
              fontSize: 11, fontWeight: 600, color: ds.textDim,
              textTransform: 'uppercase' as const, letterSpacing: '0.06em',
              marginBottom: 8,
            }}>
              Import snippet
            </div>
            <CopySnippet code={`import { ${folderName} } from '@/charts/${folderName}/${folderName}';`} />
          </div>
        </div>

        {/* Right: Audit report card */}
        <div>
          <ComponentAuditSection
            selectedChart={folderName}
            onSelectChart={() => {/* driven by picker above */}}
          />
        </div>
      </div>
    </DocsShell>
  );
}

/* ─── Tiny copy-to-clipboard snippet widget ─── */

function CopySnippet({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={{
      position: 'relative',
      background: ds.codeBg,
      border: `1px solid ${ds.codeBorder}`,
      borderRadius: ds.codeRadius,
      padding: '12px 16px',
      paddingRight: 60,
    }}>
      <code style={{
        fontFamily: ds.fontCode,
        fontSize: 12,
        color: ds.text,
        wordBreak: 'break-all' as const,
      }}>
        {code}
      </code>
      <button
        onClick={handleCopy}
        style={{
          position: 'absolute',
          top: 8,
          right: 8,
          padding: '4px 10px',
          fontSize: 11,
          fontFamily: ds.fontCode,
          fontWeight: 600,
          color: copied ? '#16a34a' : ds.textMuted,
          background: ds.surface,
          border: `1px solid ${ds.border}`,
          borderRadius: 4,
          cursor: 'pointer',
        }}
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
}
