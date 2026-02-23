import React, { useState, useCallback } from 'react';
import { ds, cardStyle, codeBlockStyle, badgeStyle, expandPanelStyle } from './docs.styles';
import { DocsShell } from './DocsShell';
import { SectionHeader, ChevronIcon } from './shared';
import {
  THEME_VARIANTS,
  TOKEN_CATEGORIES,
  CHART_THEME_DEFAULTS,
  COLOR_SCALES,
  DATA_SHAPES,
  MOTION_FACTORIES,
  THEME_USAGE_SNIPPET,
  THEME_OVERRIDE_SNIPPET,
  EXTERNAL_DATA_SNIPPET,
  RESOLVE_DATA_SNIPPET,
  ROW_MAPPING_SNIPPET,
  MOTION_USAGE_SNIPPET,
  MOTION_OVERRIDE_SNIPPET,
  ANNOTATION_TYPES,
  ANNOTATION_SHARED_FIELDS,
  ANNOTATION_USAGE_SNIPPET,
  COORD_SYSTEMS,
  TOOLTIP_CONFIG,
  TOOLTIP_USAGE_SNIPPET,
  LEGEND_USAGE_SNIPPET,
  AXIS_USAGE_SNIPPET,
  EXPORT_FORMATS,
  EXPORT_HEADER_SNIPPET,
  IMPORT_SNIPPET,
  CONTROL_TYPES,
  SCHEMA_SNIPPET,
  PLAYGROUND_PIPELINE_SNIPPET,
} from './cookbook.data';

/* ═══════════════════ Tabs ═══════════════════ */

const TABS = [
  { id: 'theme', label: 'Themes', icon: '\u25CF' },
  { id: 'data', label: 'Data Formats', icon: '\u25A0' },
  { id: 'motion', label: 'Motion', icon: '\u25B6' },
  { id: 'chrome', label: 'Axes & Tooltips', icon: '\u2500' },
  { id: 'annotations', label: 'Annotations', icon: '\u25C8' },
  { id: 'exports', label: 'Exports', icon: '\u2197' },
  { id: 'playground', label: 'Playground', icon: '\u2699' },
] as const;

type TabId = (typeof TABS)[number]['id'];

/* ═══════════════════ Sub-components ═══════════════════ */

function ColorSwatch({ colors, size = 18, gap = 3 }: { colors: string[]; size?: number; gap?: number }) {
  return (
    <div style={{ display: 'flex', gap, flexWrap: 'wrap' }}>
      {colors.map((c, i) => (
        <div
          key={i}
          title={c}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            background: c,
            border: '1px solid rgba(0,0,0,0.08)',
            flexShrink: 0,
          }}
        />
      ))}
    </div>
  );
}

function CopySnippet({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [code]);

  return (
    <div style={{ position: 'relative' }}>
      {label && (
        <div style={{
          fontSize: 11,
          fontWeight: 600,
          color: ds.textDim,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 6,
          marginTop: 16,
        }}>
          {label}
        </div>
      )}
      <div style={{ position: 'relative' }}>
        <pre style={codeBlockStyle}>{code}</pre>
        <button
          onClick={handleCopy}
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            padding: '4px 10px',
            fontSize: 11,
            fontWeight: 500,
            fontFamily: ds.fontCode,
            color: copied ? ds.accent : ds.textDim,
            background: ds.surface,
            border: `1px solid ${ds.border}`,
            borderRadius: 4,
            cursor: 'pointer',
            transition: `all ${ds.transition.fast}`,
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}

function ParamTable({ params }: { params: { name: string; type: string; default: string }[] }) {
  return (
    <div style={{ overflowX: 'auto', marginTop: 12 }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: 12,
        fontFamily: ds.fontCode,
      }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${ds.border}` }}>
            <th style={{ textAlign: 'left', padding: '6px 12px 6px 0', color: ds.textDim, fontWeight: 600, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Param</th>
            <th style={{ textAlign: 'left', padding: '6px 12px 6px 0', color: ds.textDim, fontWeight: 600, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Type</th>
            <th style={{ textAlign: 'left', padding: '6px 0', color: ds.textDim, fontWeight: 600, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Default</th>
          </tr>
        </thead>
        <tbody>
          {params.map((p) => (
            <tr key={p.name} style={{ borderBottom: `1px solid ${ds.codeBorder}` }}>
              <td style={{ padding: '6px 12px 6px 0', color: ds.accent, fontWeight: 500 }}>{p.name}</td>
              <td style={{ padding: '6px 12px 6px 0', color: ds.textMuted }}>{p.type}</td>
              <td style={{ padding: '6px 0', color: ds.text }}>{p.default}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExportRowPreview({ columns, rows }: { columns: string[]; rows: Record<string, string | number>[] }) {
  const keys = Object.keys(rows[0] || {});
  return (
    <div style={{ overflowX: 'auto', marginTop: 8 }}>
      <table style={{
        borderCollapse: 'collapse',
        fontSize: 12,
        fontFamily: ds.fontCode,
        width: '100%',
      }}>
        <thead>
          <tr>
            {keys.map((k) => (
              <th key={k} style={{
                textAlign: 'left',
                padding: '5px 14px 5px 0',
                color: ds.textDim,
                fontWeight: 600,
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                borderBottom: `1px solid ${ds.border}`,
              }}>
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {keys.map((k) => (
                <td key={k} style={{
                  padding: '4px 14px 4px 0',
                  color: typeof row[k] === 'number' ? ds.text : ds.textMuted,
                  borderBottom: `1px solid ${ds.codeBorder}`,
                }}>
                  {typeof row[k] === 'number' ? (row[k] as number).toLocaleString() : String(row[k])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AnimationTag({ type, color }: { type: string; color: string }) {
  return (
    <span style={{
      ...badgeStyle(color),
      fontSize: 9,
      letterSpacing: '0.05em',
    }}>
      {type}
    </span>
  );
}

/* ═══════════════════ Section: Themes ═══════════════════ */

function ThemeSection() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedTokens, setExpandedTokens] = useState(false);
  const [expandedChartTheme, setExpandedChartTheme] = useState(false);
  const [expandedScales, setExpandedScales] = useState(false);
  const [expandedUsage, setExpandedUsage] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
        8 theme presets built on an Economist base. Each provides design tokens + chart theme overrides
        merged via <code style={{ fontFamily: ds.fontCode, fontSize: 12, color: ds.accent }}>deepMerge</code>.
        Override only what differs.
      </p>

      {/* Theme variants */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim }}>
        Theme Variants
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {THEME_VARIANTS.map((t) => {
          const isOpen = expanded === t.id;
          return (
            <div key={t.id}>
              <div
                onClick={() => setExpanded(isOpen ? null : t.id)}
                style={cardStyle(isOpen)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ChevronIcon open={isOpen} />
                  {/* Theme preview chip */}
                  <div style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    background: t.bg,
                    border: `2px solid ${t.accent}`,
                    flexShrink: 0,
                    position: 'relative',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      position: 'absolute',
                      bottom: 0, left: 0, right: 0,
                      height: 10,
                      background: t.surface,
                    }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>{t.desc}</div>
                  </div>
                </div>
              </div>
              <div style={expandPanelStyle(isOpen)}>
                <div style={{ padding: '16px 24px 8px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 8 }}>
                    Series Palette (12 colors)
                  </div>
                  <ColorSwatch colors={t.series} size={24} gap={4} />
                  <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: t.bg, border: `1px solid ${ds.border}` }} />
                      <span style={{ fontSize: 11, color: ds.textDim, fontFamily: ds.fontCode }}>bg {t.bg}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: t.surface, border: `1px solid ${ds.border}` }} />
                      <span style={{ fontSize: 11, color: ds.textDim, fontFamily: ds.fontCode }}>surface {t.surface}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: t.accent }} />
                      <span style={{ fontSize: 11, color: ds.textDim, fontFamily: ds.fontCode }}>accent {t.accent}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Design tokens */}
      <div>
        <div
          onClick={() => setExpandedTokens(!expandedTokens)}
          style={cardStyle(expandedTokens)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedTokens} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Design Tokens Reference</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Colors, spacing, radii, typography, shadows — from <code style={{ fontFamily: ds.fontCode, fontSize: 11 }}>tokens.ts</code>
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedTokens)}>
          <div style={{ padding: '16px 24px 8px' }}>
            {TOKEN_CATEGORIES.map((cat) => (
              <div key={cat.label} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 8 }}>
                  {cat.label}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {cat.entries.map((e) => (
                    <div key={e.key} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                      {e.preview === 'color' && (
                        <div style={{ width: 14, height: 14, borderRadius: 3, background: e.value, border: '1px solid rgba(0,0,0,0.08)', flexShrink: 0 }} />
                      )}
                      <code style={{ fontFamily: ds.fontCode, color: ds.accent, fontSize: 11, minWidth: 160 }}>{e.key}</code>
                      <span style={{ color: ds.textMuted, fontFamily: ds.fontCode, fontSize: 11 }}>{e.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart theme defaults */}
      <div>
        <div
          onClick={() => setExpandedChartTheme(!expandedChartTheme)}
          style={cardStyle(expandedChartTheme)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedChartTheme} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Chart Theme Defaults</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Margin, axis, grid, and tooltip defaults from <code style={{ fontFamily: ds.fontCode, fontSize: 11 }}>chartTheme.ts</code>
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedChartTheme)}>
          <div style={{ padding: '16px 24px 8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {CHART_THEME_DEFAULTS.map((d) => (
                <div key={d.key} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                  <code style={{ fontFamily: ds.fontCode, color: ds.accent, fontSize: 11, minWidth: 200 }}>{d.key}</code>
                  <span style={{ color: ds.textMuted, fontFamily: ds.fontCode, fontSize: 11 }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Color scales */}
      <div>
        <div
          onClick={() => setExpandedScales(!expandedScales)}
          style={cardStyle(expandedScales)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedScales} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Color Scales</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Categorical, sequential ramps, and gradient defs from <code style={{ fontFamily: ds.fontCode, fontSize: 11 }}>colorScales.ts</code>
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedScales)}>
          <div style={{ padding: '16px 24px 8px' }}>
            {COLOR_SCALES.map((scale) => (
              <div key={scale.name} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: ds.text, marginBottom: 4 }}>{scale.name}</div>
                <div style={{ fontSize: 11, color: ds.textMuted, marginBottom: 6 }}>{scale.desc}</div>
                <div style={{ display: 'flex', gap: 0 }}>
                  {scale.colors.map((c, i) => (
                    <div
                      key={i}
                      title={c}
                      style={{
                        width: scale.colors.length > 6 ? 32 : 48,
                        height: 24,
                        background: c,
                        borderRadius: i === 0 ? '4px 0 0 4px' : i === scale.colors.length - 1 ? '0 4px 4px 0' : 0,
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Usage snippets */}
      <div>
        <div
          onClick={() => setExpandedUsage(!expandedUsage)}
          style={cardStyle(expandedUsage)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedUsage} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Usage Examples</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                ThemeProvider, useTheme(), and deepMerge override patterns
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedUsage)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={THEME_USAGE_SNIPPET} label="ThemeProvider + useTheme()" />
            <CopySnippet code={THEME_OVERRIDE_SNIPPET} label="Deep-merge a single override" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Section: Data Formats ═══════════════════ */

function DataSection() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedPipeline, setExpandedPipeline] = useState(false);
  const [expandedMapping, setExpandedMapping] = useState(false);
  const [expandedExternal, setExpandedExternal] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
        Every chart uses <code style={{ fontFamily: ds.fontCode, fontSize: 12, color: ds.accent }}>ExportRow[]</code> as
        the universal flat-object exchange format. 9 data shape categories cover all 165 charts.
      </p>

      {/* Data shapes */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim }}>
        {DATA_SHAPES.length} Data Shape Categories
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {DATA_SHAPES.map((shape) => {
          const isOpen = expanded === shape.id;
          return (
            <div key={shape.id}>
              <div
                onClick={() => setExpanded(isOpen ? null : shape.id)}
                style={cardStyle(isOpen)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ChevronIcon open={isOpen} />
                  <span style={badgeStyle(shape.color)}>{shape.name}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: ds.textMuted }}>{shape.desc}</div>
                  </div>
                </div>
              </div>
              <div style={expandPanelStyle(isOpen)}>
                <div style={{ padding: '16px 24px 8px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
                    Used by
                  </div>
                  <div style={{ fontSize: 12, color: ds.textMuted, marginBottom: 12, lineHeight: 1.5 }}>
                    {shape.charts}
                  </div>

                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
                    Example ExportRow[]
                  </div>
                  <ExportRowPreview columns={shape.columns} rows={shape.rows} />

                  <CopySnippet code={shape.code} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pipeline */}
      <div>
        <div
          onClick={() => setExpandedPipeline(!expandedPipeline)}
          style={cardStyle(expandedPipeline)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedPipeline} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>resolveData() Pipeline</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                How toExportRows() / fromExportRows() / resolveData() form the data round-trip
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedPipeline)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={RESOLVE_DATA_SNIPPET} />
          </div>
        </div>
      </div>

      {/* Row mapping */}
      <div>
        <div
          onClick={() => setExpandedMapping(!expandedMapping)}
          style={cardStyle(expandedMapping)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedMapping} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Row Mapping Heuristics</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                How column detection works: exact match, substring, positional fallback
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedMapping)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={ROW_MAPPING_SNIPPET} />
          </div>
        </div>
      </div>

      {/* External data usage */}
      <div>
        <div
          onClick={() => setExpandedExternal(!expandedExternal)}
          style={cardStyle(expandedExternal)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedExternal} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>External Data Usage</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                How to pass your own data to any chart via the externalData prop
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedExternal)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={EXTERNAL_DATA_SNIPPET} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Section: Motion ═══════════════════ */

function MotionSection() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedPattern, setExpandedPattern] = useState(false);
  const [expandedOverride, setExpandedOverride] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
        8 Framer Motion animation factories in <code style={{ fontFamily: ds.fontCode, fontSize: 12, color: ds.accent }}>motionFactories.ts</code>.
        Each chart's <code style={{ fontFamily: ds.fontCode, fontSize: 12 }}>.motion.ts</code> calls one factory with custom params.
      </p>

      {/* Factories */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim }}>
        Motion Factories
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {MOTION_FACTORIES.map((f) => {
          const isOpen = expanded === f.id;
          return (
            <div key={f.id}>
              <div
                onClick={() => setExpanded(isOpen ? null : f.id)}
                style={cardStyle(isOpen)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <ChevronIcon open={isOpen} />
                  <code style={{
                    fontFamily: ds.fontCode,
                    fontSize: 13,
                    fontWeight: 600,
                    color: f.color,
                  }}>
                    {f.name}()
                  </code>
                  <AnimationTag type={f.animationType} color={f.color} />
                  <span style={{ fontSize: 11, color: ds.textDim, marginLeft: 'auto' }}>
                    {f.chartCount} charts
                  </span>
                </div>
                <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 6, marginLeft: 28 }}>
                  {f.desc}
                </div>
              </div>
              <div style={expandPanelStyle(isOpen)}>
                <div style={{ padding: '16px 24px 8px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
                    Used by
                  </div>
                  <div style={{ fontSize: 12, color: ds.textMuted, marginBottom: 12, lineHeight: 1.5 }}>
                    {f.usedBy}
                  </div>

                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
                    Parameters
                  </div>
                  <ParamTable params={f.params} />

                  <CopySnippet code={f.code} label="Example" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Motion pattern */}
      <div>
        <div
          onClick={() => setExpandedPattern(!expandedPattern)}
          style={cardStyle(expandedPattern)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedPattern} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Chart-Level Motion Pattern</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                How .motion.ts files use factories and expose static defaults
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedPattern)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={MOTION_USAGE_SNIPPET} />
          </div>
        </div>
      </div>

      {/* Motion overrides */}
      <div>
        <div
          onClick={() => setExpandedOverride(!expandedOverride)}
          style={cardStyle(expandedOverride)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedOverride} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Custom Motion Overrides</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                How to pass custom animation params at runtime via motionOverrides
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedOverride)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={MOTION_OVERRIDE_SNIPPET} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Section: Axes, Tooltips & Legends ═══════════════════ */

function ChromeSection() {
  const [expandedTooltip, setExpandedTooltip] = useState(false);
  const [expandedTooltipUsage, setExpandedTooltipUsage] = useState(false);
  const [expandedAxis, setExpandedAxis] = useState(false);
  const [expandedLegend, setExpandedLegend] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
        Shared chart chrome — axes, grid lines, tooltips, and interactive legends. All configured via
        <code style={{ fontFamily: ds.fontCode, fontSize: 12, color: ds.accent }}> chartTheme</code> and
        theme-aware utility functions.
      </p>

      {/* Tooltip config */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim }}>
        Tooltips
      </div>
      <div>
        <div onClick={() => setExpandedTooltip(!expandedTooltip)} style={cardStyle(expandedTooltip)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedTooltip} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Tooltip Configuration</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                <code style={{ fontFamily: ds.fontCode, fontSize: 11 }}>getTooltipStyles(chartTheme)</code> — builds CSS from theme config
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedTooltip)}>
          <div style={{ padding: '16px 24px 8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {TOOLTIP_CONFIG.map((t) => (
                <div key={t.key} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                  <code style={{ fontFamily: ds.fontCode, color: ds.accent, fontSize: 11, minWidth: 180 }}>{t.key}</code>
                  <span style={{ color: ds.textMuted, fontFamily: ds.fontCode, fontSize: 11, minWidth: 200 }}>{t.value}</span>
                  <span style={{ color: ds.textDim, fontSize: 11 }}>{t.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div>
        <div onClick={() => setExpandedTooltipUsage(!expandedTooltipUsage)} style={cardStyle(expandedTooltipUsage)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedTooltipUsage} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Tooltip Usage Pattern</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Using @visx/tooltip with getTooltipStyles() and localPoint()
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedTooltipUsage)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={TOOLTIP_USAGE_SNIPPET} />
          </div>
        </div>
      </div>

      {/* Axes & Grid */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim, marginTop: 8 }}>
        Axes & Grid
      </div>
      <div>
        <div onClick={() => setExpandedAxis(!expandedAxis)} style={cardStyle(expandedAxis)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedAxis} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Axis & Grid Configuration</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                @visx/axis + @visx/grid styled via chartTheme. Every chart spreads these defaults.
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedAxis)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={AXIS_USAGE_SNIPPET} />
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim, marginTop: 8 }}>
        Interactive Legend
      </div>
      <div>
        <div onClick={() => setExpandedLegend(!expandedLegend)} style={cardStyle(expandedLegend)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedLegend} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>InteractiveLegend Component</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Clickable legend with series visibility toggling. Accepts LegendItem[] with key/label/color.
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedLegend)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={LEGEND_USAGE_SNIPPET} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Section: Annotations ═══════════════════ */

function AnnotationsSection() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedShared, setExpandedShared] = useState(false);
  const [expandedCoord, setExpandedCoord] = useState(false);
  const [expandedUsage, setExpandedUsage] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
        5 annotation types rendered as SVG overlays via <code style={{ fontFamily: ds.fontCode, fontSize: 12, color: ds.accent }}>AnnotationLayer</code>.
        Each chart provides a coordinate resolver to map data values to pixel positions.
      </p>

      {/* Annotation types */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim }}>
        Annotation Types
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ANNOTATION_TYPES.map((a) => {
          const isOpen = expanded === a.id;
          return (
            <div key={a.id}>
              <div onClick={() => setExpanded(isOpen ? null : a.id)} style={cardStyle(isOpen)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ChevronIcon open={isOpen} />
                  <span style={badgeStyle(a.color)}>{a.name}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: ds.textMuted }}>{a.desc}</div>
                  </div>
                </div>
              </div>
              <div style={expandPanelStyle(isOpen)}>
                <div style={{ padding: '16px 24px 8px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
                    Type-Specific Fields
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: 12 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: ds.fontCode }}>
                      <thead>
                        <tr style={{ borderBottom: `1px solid ${ds.border}` }}>
                          <th style={{ textAlign: 'left', padding: '6px 12px 6px 0', color: ds.textDim, fontWeight: 600, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Field</th>
                          <th style={{ textAlign: 'left', padding: '6px 12px 6px 0', color: ds.textDim, fontWeight: 600, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Type</th>
                          <th style={{ textAlign: 'left', padding: '6px 0', color: ds.textDim, fontWeight: 600, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {a.fields.map((f) => (
                          <tr key={f.name} style={{ borderBottom: `1px solid ${ds.codeBorder}` }}>
                            <td style={{ padding: '6px 12px 6px 0', color: f.required ? ds.accent : ds.textMuted, fontWeight: f.required ? 500 : 400 }}>{f.name}{f.required ? '' : '?'}</td>
                            <td style={{ padding: '6px 12px 6px 0', color: ds.textMuted }}>{f.type}</td>
                            <td style={{ padding: '6px 0', color: ds.text, fontFamily: ds.fontBody, fontSize: 12 }}>{f.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <CopySnippet code={a.code} label="Example" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Shared fields */}
      <div>
        <div onClick={() => setExpandedShared(!expandedShared)} style={cardStyle(expandedShared)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedShared} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Shared Base Fields</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Fields available on all annotation types (id, type, label, color, visible, opacity, animate, editable)
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedShared)}>
          <div style={{ padding: '16px 24px 8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {ANNOTATION_SHARED_FIELDS.map((f) => (
                <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                  <code style={{ fontFamily: ds.fontCode, color: ds.accent, fontSize: 11, minWidth: 120 }}>{f.name}</code>
                  <span style={{ color: ds.textDim, fontFamily: ds.fontCode, fontSize: 11, minWidth: 120 }}>{f.type}</span>
                  <span style={{ color: ds.textMuted, fontSize: 12 }}>{f.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Coordinate systems */}
      <div>
        <div onClick={() => setExpandedCoord(!expandedCoord)} style={cardStyle(expandedCoord)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedCoord} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Coordinate Systems</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                5 coordinate systems for resolving data values to pixel positions
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedCoord)}>
          <div style={{ padding: '16px 24px 8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {COORD_SYSTEMS.map((cs) => (
                <div key={cs.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={badgeStyle(cs.color)}>{cs.name}</span>
                  <span style={{ fontSize: 12, color: ds.textMuted }}>{cs.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Usage */}
      <div>
        <div onClick={() => setExpandedUsage(!expandedUsage)} style={cardStyle(expandedUsage)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedUsage} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>AnnotationLayer Usage</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                How to build a coordinate resolver and render annotations in a chart
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedUsage)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={ANNOTATION_USAGE_SNIPPET} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Section: Exports ═══════════════════ */

function ExportsSection() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedHeader, setExpandedHeader] = useState(false);
  const [expandedImport, setExpandedImport] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
        5 export formats (PNG, SVG, CSV, JSON, Excel) and 2 import formats (XLS, JSON).
        All visual exports support optional branded header bars.
      </p>

      {/* Export formats */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim }}>
        Export Formats
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {EXPORT_FORMATS.map((fmt) => {
          const isOpen = expanded === fmt.id;
          return (
            <div key={fmt.id}>
              <div onClick={() => setExpanded(isOpen ? null : fmt.id)} style={cardStyle(isOpen)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ChevronIcon open={isOpen} />
                  <span style={badgeStyle(fmt.color)}>{fmt.name}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: ds.textMuted }}>{fmt.desc}</div>
                  </div>
                </div>
              </div>
              <div style={expandPanelStyle(isOpen)}>
                <div style={{ padding: '16px 24px 8px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
                    File
                  </div>
                  <code style={{ fontFamily: ds.fontCode, fontSize: 12, color: ds.textMuted }}>{fmt.file}</code>

                  <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4, marginTop: 12 }}>
                    Signature
                  </div>
                  <code style={{ fontFamily: ds.fontCode, fontSize: 12, color: ds.accent }}>{fmt.signature}</code>

                  <CopySnippet code={fmt.code} label="Example" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Export header */}
      <div>
        <div onClick={() => setExpandedHeader(!expandedHeader)} style={cardStyle(expandedHeader)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedHeader} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>ExportHeader Interface</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Branded header bar config shared by PNG and SVG exports
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedHeader)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={EXPORT_HEADER_SNIPPET} />
          </div>
        </div>
      </div>

      {/* Import */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim, marginTop: 8 }}>
        Import Services
      </div>
      <div>
        <div onClick={() => setExpandedImport(!expandedImport)} style={cardStyle(expandedImport)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedImport} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>File Import (XLS + JSON)</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Parse uploaded files into ExportRow[] for injection into any chart
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedImport)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={IMPORT_SNIPPET} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Section: Playground ═══════════════════ */

function PlaygroundSection() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedSchema, setExpandedSchema] = useState(false);
  const [expandedPipeline, setExpandedPipeline] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
        Schema-driven control system for real-time chart customization. 4 control types drive
        style and motion overrides via a flat dot-path map.
      </p>

      {/* Control types */}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.textDim }}>
        Control Types
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {CONTROL_TYPES.map((ct) => {
          const isOpen = expanded === ct.id;
          return (
            <div key={ct.id}>
              <div onClick={() => setExpanded(isOpen ? null : ct.id)} style={cardStyle(isOpen)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ChevronIcon open={isOpen} />
                  <span style={badgeStyle(ct.color)}>{ct.name}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: ds.textMuted }}>{ct.desc}</div>
                  </div>
                </div>
              </div>
              <div style={expandPanelStyle(isOpen)}>
                <div style={{ padding: '4px 24px 8px' }}>
                  <CopySnippet code={ct.code} label="ControlDescriptor" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Schema pattern */}
      <div>
        <div onClick={() => setExpandedSchema(!expandedSchema)} style={cardStyle(expandedSchema)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedSchema} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>ChartSchema Pattern</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                Full schema example with styleControls, motionControls, and buildVariants()
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedSchema)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={SCHEMA_SNIPPET} />
          </div>
        </div>
      </div>

      {/* Pipeline */}
      <div>
        <div onClick={() => setExpandedPipeline(!expandedPipeline)} style={cardStyle(expandedPipeline)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ChevronIcon open={expandedPipeline} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>Override Pipeline</div>
              <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>
                How control changes flow through unflatten, buildVariants, and deepMerge to the chart
              </div>
            </div>
          </div>
        </div>
        <div style={expandPanelStyle(expandedPipeline)}>
          <div style={{ padding: '4px 24px 8px' }}>
            <CopySnippet code={PLAYGROUND_PIPELINE_SNIPPET} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Main Page ═══════════════════ */

export function CookbookPage() {
  const [activeTab, setActiveTab] = useState<TabId>('theme');

  return (
    <DocsShell activePage="/docs/cookbook">
      {/* Page header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{
          fontSize: 24,
          fontWeight: 700,
          color: ds.text,
          fontFamily: ds.fontBody,
          letterSpacing: '-0.02em',
          marginBottom: 8,
        }}>
          Cookbook
        </h1>
        <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
          Practical reference for the chart library's core systems. Copy-paste snippets
          for themes, data, motion, annotations, exports, and more.
        </p>
      </div>

      {/* Tab bar */}
      <div style={{
        display: 'flex',
        gap: 2,
        marginBottom: 32,
        borderBottom: `1px solid ${ds.border}`,
        paddingBottom: 0,
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
      }}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '10px 14px',
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                fontFamily: ds.fontBody,
                color: isActive ? ds.accent : ds.textMuted,
                background: 'transparent',
                border: 'none',
                borderBottom: isActive ? `2px solid ${ds.accent}` : '2px solid transparent',
                cursor: 'pointer',
                transition: `all ${ds.transition.fast}`,
                marginBottom: -1,
              }}
            >
              <span style={{ marginRight: 6, fontSize: 10, opacity: 0.6 }}>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {activeTab === 'theme' && (
        <>
          <SectionHeader number={1} title="Theme System" />
          <ThemeSection />
        </>
      )}
      {activeTab === 'data' && (
        <>
          <SectionHeader number={2} title="Data Formats" />
          <DataSection />
        </>
      )}
      {activeTab === 'motion' && (
        <>
          <SectionHeader number={3} title="Motion Styles" />
          <MotionSection />
        </>
      )}
      {activeTab === 'chrome' && (
        <>
          <SectionHeader number={4} title="Axes, Tooltips & Legends" />
          <ChromeSection />
        </>
      )}
      {activeTab === 'annotations' && (
        <>
          <SectionHeader number={5} title="Annotations" />
          <AnnotationsSection />
        </>
      )}
      {activeTab === 'exports' && (
        <>
          <SectionHeader number={6} title="Export & Import" />
          <ExportsSection />
        </>
      )}
      {activeTab === 'playground' && (
        <>
          <SectionHeader number={7} title="Playground Controls" />
          <PlaygroundSection />
        </>
      )}
    </DocsShell>
  );
}
