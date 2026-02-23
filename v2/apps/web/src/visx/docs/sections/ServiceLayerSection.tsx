import React from 'react';
import { SERVICES } from '../docs.data';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, sectionTitleStyle, expandPanelStyle } from '../docs.styles';

export function ServiceLayerSection({
  expandedService,
  onToggleService,
}: {
  expandedService: string | null;
  onToggleService: (id: string) => void;
}) {
  return (
    <section style={{ marginBottom: ds.sectionGap }}>
      <SectionHeader number={7} title="Service Layer Map" />
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: 12,
      }}>
        {SERVICES.map((svc) => {
          const open = expandedService === svc.id;
          return (
            <div
              key={svc.id}
              onClick={() => onToggleService(svc.id)}
              style={cardStyle(open)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 20, lineHeight: 1, marginTop: 2 }}>{svc.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 15, color: ds.text, marginBottom: 2 }}>
                    {svc.title}
                  </div>
                  <div style={{
                    fontFamily: ds.fontCode, fontSize: 11, color: ds.textDim,
                  }}>
                    {svc.file}
                  </div>
                </div>
                <ChevronIcon open={open} />
              </div>

              <p style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.5, margin: 0 }}>
                {svc.desc}
              </p>

              <div style={expandPanelStyle(open)}>
                <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${ds.border}` }}>
                  <p style={{ ...sectionTitleStyle, marginBottom: 10 }}>Key Exports</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {svc.exports.map((exp, i) => (
                      <code key={i} style={{
                        fontFamily: ds.fontCode, fontSize: 12,
                        padding: '4px 10px', borderRadius: 4,
                        background: ds.codeBg, color: ds.text,
                      }}>
                        {exp}
                      </code>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
