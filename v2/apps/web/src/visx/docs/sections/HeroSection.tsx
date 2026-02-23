import React from 'react';
import { LAYERS } from '../docs.data';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, sectionTitleStyle, codeBlockStyle, badgeStyle, expandPanelStyle } from '../docs.styles';

export function HeroSection({
  expandedLayer,
  onToggleLayer,
}: {
  expandedLayer: string | null;
  onToggleLayer: (id: string) => void;
}) {
  return (
    <section style={{ marginBottom: ds.sectionGap }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 56 }}>
        {/* Animated gradient line */}
        <div style={{
          height: 3, maxWidth: 200, margin: '0 auto 32px',
          borderRadius: 2,
          background: `linear-gradient(90deg, transparent, ${ds.accent}, transparent)`,
          animation: 'accentPulse 3s ease-in-out infinite',
        }} />
        <p style={{
          display: 'inline-block', padding: '4px 14px',
          background: ds.accentMuted, border: `1px solid rgba(227,18,11,0.2)`,
          borderRadius: 20, color: ds.accent,
          fontSize: 12, fontWeight: 500, letterSpacing: '0.03em',
          marginBottom: 20,
        }}>
          165 Charts &middot; 6-Layer Architecture
        </p>
        <h1 style={{
          fontSize: 'clamp(36px, 6vw, 56px)',
          fontWeight: 700, color: ds.text,
          lineHeight: 1.1, letterSpacing: '-0.03em',
          fontFamily: ds.fontBody, marginBottom: 16,
        }}>
          Architecture Explorer
        </h1>
        <p style={{
          fontSize: 16, color: ds.textMuted, lineHeight: 1.6,
          maxWidth: 520, margin: '0 auto',
        }}>
          Interactive guide to the chart factory architecture &mdash; layers,
          data flow, services, and coverage metrics.
        </p>
      </div>

      {/* Layer diagram */}
      <SectionHeader number={1} title="Factory Layers" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {LAYERS.map((layer) => {
          const open = expandedLayer === layer.id;
          return (
            <div key={layer.id}>
              <div
                onClick={() => onToggleLayer(layer.id)}
                style={{
                  ...cardStyle(open),
                  display: 'flex', alignItems: 'center', gap: 14,
                }}
              >
                <div style={{
                  width: 4, height: 36, borderRadius: 2,
                  background: open ? layer.color : '#e0e0e0',
                  transition: `background ${ds.transition.fast}`,
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
                    <span style={{ fontWeight: 600, fontSize: 15, color: ds.text }}>
                      {layer.name}
                    </span>
                    <span style={{
                      fontFamily: ds.fontCode, fontSize: 12, color: ds.textDim,
                    }}>
                      {layer.ext}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.4, margin: 0 }}>
                    {layer.desc}
                  </p>
                </div>
                <span style={badgeStyle(layer.color)}>{layer.count}/165</span>
                <ChevronIcon open={open} />
              </div>

              {/* Expanded panel */}
              <div style={expandPanelStyle(open)}>
                <div style={{
                  padding: '16px 24px 20px 42px',
                  borderLeft: `2px solid ${layer.color}22`,
                  marginLeft: 26,
                }}>
                  <p style={sectionTitleStyle}>Exports</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {layer.exports.map((e, i) => (
                      <code key={i} style={{
                        fontSize: 12, fontFamily: ds.fontCode,
                        padding: '3px 10px', borderRadius: 4,
                        background: ds.surface, border: `1px solid ${ds.border}`,
                        color: layer.color,
                      }}>
                        {e}
                      </code>
                    ))}
                  </div>

                  <p style={sectionTitleStyle}>Connections</p>
                  <ul style={{
                    listStyle: 'none', padding: 0, margin: '0 0 16px',
                    display: 'flex', flexWrap: 'wrap', gap: 6,
                  }}>
                    {layer.connections.map((c, i) => (
                      <li key={i} style={{
                        fontSize: 12, padding: '3px 10px', borderRadius: 4,
                        background: ds.codeBg,
                        border: `1px solid ${ds.border}`,
                        color: ds.textMuted,
                      }}>
                        {c}
                      </li>
                    ))}
                  </ul>

                  <p style={sectionTitleStyle}>Example &mdash; BarChart</p>
                  <pre style={codeBlockStyle}>{layer.code}</pre>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
