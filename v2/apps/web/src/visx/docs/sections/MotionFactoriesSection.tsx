import React from 'react';
import { FACTORIES } from '../docs.data';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, sectionTitleStyle, codeBlockStyle, badgeStyle, expandPanelStyle } from '../docs.styles';

export function MotionFactoriesSection({
  expandedFactory,
  onToggleFactory,
}: {
  expandedFactory: string | null;
  onToggleFactory: (id: string) => void;
}) {
  return (
    <section style={{ marginBottom: ds.sectionGap }}>
      <SectionHeader number={6} title="Motion Factories" />
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, marginBottom: 8 }}>
        Shared animation primitives in <code style={{ fontFamily: ds.fontCode, fontSize: 13, color: '#014d64' }}>src/lib/motionFactories.ts</code>.
        Each chart&apos;s <code style={{ fontFamily: ds.fontCode, fontSize: 13, color: '#014d64' }}>.motion.ts</code> file
        calls one of these factories with chart-specific params, then re-exports the resulting Variants.
      </p>
      <p style={{ fontSize: 13, color: ds.textDim, marginBottom: 28 }}>
        All factories accept <code style={{ fontFamily: ds.fontCode, fontSize: 12 }}>MotionParams</code>:
        {' { duration, stagger, ease, delay, ...extra }'}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {FACTORIES.map((fac) => {
          const open = expandedFactory === fac.id;
          return (
            <div key={fac.id}>
              <div
                onClick={() => onToggleFactory(fac.id)}
                style={{
                  ...cardStyle(open),
                  display: 'flex', alignItems: 'center', gap: 14,
                }}
              >
                <div style={{
                  width: 4, height: 36, borderRadius: 2,
                  background: open ? fac.color : '#e0e0e0',
                  transition: `background ${ds.transition.fast}`,
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 2 }}>
                    <code style={{ fontWeight: 600, fontSize: 14, fontFamily: ds.fontCode, color: fac.color }}>
                      {fac.name}()
                    </code>
                    <span style={badgeStyle(fac.color)}>{fac.chartCount} charts</span>
                  </div>
                  <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.4, margin: 0 }}>
                    {fac.desc}
                  </p>
                </div>
                <ChevronIcon open={open} />
              </div>

              <div style={expandPanelStyle(open)}>
                <div style={{
                  padding: '16px 24px 20px 42px',
                  borderLeft: `2px solid ${fac.color}22`,
                  marginLeft: 26,
                }}>
                  <p style={sectionTitleStyle}>Used By</p>
                  <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.5, marginBottom: 16 }}>
                    {fac.usedBy}
                  </p>

                  <p style={sectionTitleStyle}>Parameters</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {fac.params.map((p, i) => (
                      <code key={i} style={{
                        fontSize: 12, fontFamily: ds.fontCode,
                        padding: '3px 10px', borderRadius: 4,
                        background: ds.codeBg, border: `1px solid ${ds.codeBorder}`,
                        color: '#1a1a1a',
                      }}>
                        {p}
                      </code>
                    ))}
                  </div>

                  <p style={sectionTitleStyle}>Example</p>
                  <pre style={codeBlockStyle}>{fac.code}</pre>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
