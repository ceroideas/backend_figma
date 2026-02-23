import React from 'react';
import { ds, cardStyle } from './docs.styles';
import { DocsShell } from './DocsShell';
import { SectionHeader } from './shared';

export function ChangelogPage() {
  return (
    <DocsShell activePage="/docs/changelog">
      <SectionHeader number={1} title="Changelog" />

      <p style={{ fontSize: 14, color: ds.textMuted, marginBottom: 28, maxWidth: 640, lineHeight: 1.6 }}>
        Release notes and migration history. Auto-generated from git commits and release tags.
      </p>

      {/* Placeholder */}
      <div style={{
        ...cardStyle(false),
        cursor: 'default',
        padding: '40px 32px',
        textAlign: 'center' as const,
      }}>
        <div style={{ fontSize: 32, marginBottom: 16 }}>{'\u{1F4DD}'}</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: ds.text, marginBottom: 8 }}>
          Coming soon
        </div>
        <p style={{ fontSize: 13, color: ds.textMuted, maxWidth: 400, margin: '0 auto', lineHeight: 1.6 }}>
          This page will auto-generate a changelog from git history and release notes.
          For now, check the repository commits for the latest changes.
        </p>
      </div>

      {/* Recent milestones */}
      <div style={{ marginTop: 32 }}>
        <div style={{
          fontSize: 13, fontWeight: 600, letterSpacing: '0.08em',
          textTransform: 'uppercase' as const, color: ds.textDim, marginBottom: 16,
        }}>
          Recent milestones
        </div>

        {[
          { version: '0.1.0', date: 'Feb 2026', title: 'Initial release', desc: '165 charts, 6 layers, full data connectivity pipeline' },
          { version: '0.0.1', date: 'Feb 2026', title: 'Project scaffolding', desc: 'Astro + React + visx monorepo setup' },
        ].map(entry => (
          <div key={entry.version} style={{
            ...cardStyle(false),
            cursor: 'default',
            marginBottom: 12,
            display: 'flex',
            gap: 16,
            alignItems: 'flex-start',
          }}>
            <span style={{
              fontFamily: ds.fontCode,
              fontSize: 13,
              fontWeight: 700,
              color: ds.accent,
              flexShrink: 0,
              minWidth: 60,
            }}>
              {entry.version}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>
                  {entry.title}
                </span>
                <span style={{ fontSize: 12, color: ds.textDim }}>
                  {entry.date}
                </span>
              </div>
              <p style={{ fontSize: 13, color: ds.textMuted, margin: 0, lineHeight: 1.5 }}>
                {entry.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </DocsShell>
  );
}
