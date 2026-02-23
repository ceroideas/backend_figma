import React from 'react';
import { DATA_PATTERNS } from '../docs.data';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, codeBlockStyle, expandPanelStyle } from '../docs.styles';

export function DataPatternsSection({
  expandedPattern,
  onTogglePattern,
}: {
  expandedPattern: string | null;
  onTogglePattern: (id: string) => void;
}) {
  return (
    <section style={{ marginBottom: ds.sectionGap }}>
      <SectionHeader number={4} title="Data Patterns" />
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, marginBottom: 28 }}>
        How data flows from a central JSON store through typed accessors, round-trip serialization, and heuristic column mapping.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {DATA_PATTERNS.map((pattern) => {
          const open = expandedPattern === pattern.id;
          return (
            <div key={pattern.id}>
              <div
                onClick={() => onTogglePattern(pattern.id)}
                style={{
                  ...cardStyle(open),
                  display: 'flex', alignItems: 'center', gap: 14,
                }}
              >
                <div style={{
                  width: 4, height: 36, borderRadius: 2,
                  background: open ? pattern.color : '#e0e0e0',
                  transition: `background ${ds.transition.fast}`,
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: ds.text }}>
                      {pattern.label}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.4, margin: 0 }}>
                    {pattern.desc}
                  </p>
                </div>
                <ChevronIcon open={open} />
              </div>

              <div style={expandPanelStyle(open)}>
                <div style={{
                  padding: '8px 24px 20px 42px',
                  borderLeft: `2px solid ${pattern.color}22`,
                  marginLeft: 26,
                }}>
                  <pre style={codeBlockStyle}>{pattern.code}</pre>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
