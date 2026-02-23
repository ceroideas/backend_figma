import React from 'react';
import { ds } from './docs.styles';
import { DocsNav } from './DocsNav';

interface DocsShellProps {
  activePage: string;
  children: React.ReactNode;
}

export function DocsShell({ activePage, children }: DocsShellProps) {
  return (
    <div style={{
      minHeight: '100vh',
      background: ds.bg,
      backgroundImage: `radial-gradient(${ds.bgDot} 1px, transparent 1px)`,
      backgroundSize: '24px 24px',
      color: ds.text,
      fontFamily: ds.fontBody,
    }}>
      {/* Global keyframe injection */}
      <style>{`
        @keyframes accentPulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        select option {
          background: #ffffff;
          color: #1a1a1a;
        }
      `}</style>

      <DocsNav activePage={activePage} />

      <div style={{
        maxWidth: ds.maxWidth,
        margin: '0 auto',
        padding: '40px 24px 80px',
      }}>
        {children}

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          paddingTop: 40,
          borderTop: `1px solid ${ds.border}`,
          color: ds.textDim,
          fontSize: 12,
        }}>
          Built with React + visx + Framer Motion &mdash; 165 charts, 6 layers, 0 shortcuts.
        </div>
      </div>
    </div>
  );
}
