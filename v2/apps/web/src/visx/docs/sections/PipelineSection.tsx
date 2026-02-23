import React from 'react';
import { PIPELINE_NODES } from '../docs.data';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, codeBlockStyle, expandPanelStyle } from '../docs.styles';

export function PipelineSection({
  expandedNode,
  onToggleNode,
}: {
  expandedNode: string | null;
  onToggleNode: (id: string) => void;
}) {
  return (
    <section style={{ marginBottom: ds.sectionGap }}>
      <SectionHeader number={3} title="Data Flow Pipeline" />
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, marginBottom: 28 }}>
        How user interactions in the Playground transform into chart props &mdash; from slider drag to rendered pixel.
      </p>

      {/* Pipeline */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 12,
      }}>
        {PIPELINE_NODES.map((node, idx) => {
          const open = expandedNode === node.id;
          return (
            <div key={node.id} style={{ position: 'relative' }}>
              <div
                onClick={() => onToggleNode(node.id)}
                style={{
                  ...cardStyle(open),
                  height: open ? 'auto' : undefined,
                }}
              >
                {/* Step number */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10,
                }}>
                  <span style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 24, height: 24, borderRadius: 6,
                    background: ds.accentMuted, color: ds.accent,
                    fontSize: 11, fontWeight: 700, fontFamily: ds.fontCode,
                  }}>
                    {idx + 1}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>
                    {node.label}
                  </span>
                  <span style={{ marginLeft: 'auto' }}>
                    <ChevronIcon open={open} />
                  </span>
                </div>

                <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.5, margin: 0 }}>
                  {node.desc}
                </p>

                {/* Expanded detail */}
                <div style={expandPanelStyle(open)}>
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${ds.border}` }}>
                    <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.6, marginBottom: 12 }}>
                      {node.detail}
                    </p>
                    <pre style={{ ...codeBlockStyle, fontSize: 11.5 }}>{node.example}</pre>
                  </div>
                </div>
              </div>

              {/* Arrow connector (not on last) */}
              {idx < PIPELINE_NODES.length - 1 && (
                <div style={{
                  display: 'none', /* Hidden on mobile grid, visible on desktop row via media query handled by auto-fit */
                }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Pipeline flow summary */}
      <div style={{
        marginTop: 20, padding: '14px 20px',
        background: ds.surface, borderRadius: ds.pillRadius,
        border: `1px solid ${ds.border}`,
        fontFamily: ds.fontCode, fontSize: 12, color: ds.textMuted,
        overflowX: 'auto', whiteSpace: 'nowrap',
        textAlign: 'center',
      }}>
        Input &rarr; Schema &rarr; FlatMap &rarr; unflatten + buildVariants &rarr; deepMerge &rarr; Chart
      </div>
    </section>
  );
}
