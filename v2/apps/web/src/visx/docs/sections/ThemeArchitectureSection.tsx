import React from 'react';
import { THEME_LAYERS } from '../docs.data';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, codeBlockStyle, expandPanelStyle } from '../docs.styles';

export function ThemeArchitectureSection({
  expandedThemeLayer,
  onToggleThemeLayer,
}: {
  expandedThemeLayer: string | null;
  onToggleThemeLayer: (id: string) => void;
}) {
  return (
    <section style={{ marginBottom: ds.sectionGap }}>
      <SectionHeader number={5} title="Theme Architecture" />
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, marginBottom: 28 }}>
        A 4-layer merge pipeline: Design Tokens &rarr; Chart Theme &rarr; Chart Styles &rarr; Runtime Overrides.
        Eight theme presets, all built by deep-merging over the Economist base.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {THEME_LAYERS.map((layer) => {
          const open = expandedThemeLayer === layer.id;
          return (
            <div key={layer.id}>
              <div
                onClick={() => onToggleThemeLayer(layer.id)}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 2 }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: ds.text }}>
                      {layer.label}
                    </span>
                    <span style={{
                      fontFamily: ds.fontCode, fontSize: 11, color: ds.textDim,
                    }}>
                      {layer.file}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.4, margin: 0 }}>
                    {layer.desc}
                  </p>
                </div>
                <ChevronIcon open={open} />
              </div>

              <div style={expandPanelStyle(open)}>
                <div style={{
                  padding: '8px 24px 20px 42px',
                  borderLeft: `2px solid ${layer.color}22`,
                  marginLeft: 26,
                }}>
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
