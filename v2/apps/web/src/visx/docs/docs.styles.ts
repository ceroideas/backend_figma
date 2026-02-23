/** Shared style constants for the Architecture Explorer docs page — light theme */

export const ds = {
  // Colors — light theme matching main page
  bg: 'var(--page-bg, #f2f2f2)',
  bgDot: 'rgba(0,0,0,0.03)',
  surface: '#ffffff',
  surfaceHover: '#f7f7f7',
  surfaceActive: '#f0f0f2',
  border: '#e0e0e0',
  borderAccent: '#c8c8cc',
  accent: '#e3120b',
  accentMuted: 'rgba(227, 18, 11, 0.08)',
  accentGlow: 'rgba(227, 18, 11, 0.04)',
  text: 'var(--page-color, #1a1a1a)',
  textMuted: 'var(--page-color-muted, #4a4a4a)',
  textDim: '#888888',
  codeBg: '#f6f6f8',
  codeBorder: '#e4e4e8',

  // Typography
  fontBody: "'Inter', system-ui, -apple-system, sans-serif",
  fontCode: "'JetBrains Mono', 'SF Mono', Menlo, monospace",

  // Sizing
  maxWidth: 1120,
  sectionGap: 80,
  cardRadius: 12,
  pillRadius: 8,
  codeRadius: 8,

  // Card
  glass: {
    background: '#ffffff',
    backdropFilter: 'none',
    border: '1px solid #e0e0e0',
    borderRadius: 12,
  },

  // Transitions
  transition: {
    fast: '150ms ease',
    normal: '250ms ease',
    slow: '400ms cubic-bezier(0.16, 1, 0.3, 1)',
    expand: '350ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
} as const;

/** Reusable inline style builders */
export const cardStyle = (expanded = false): React.CSSProperties => ({
  background: expanded ? ds.surfaceActive : ds.glass.background,
  border: expanded ? `1px solid ${ds.borderAccent}` : ds.glass.border,
  borderRadius: ds.glass.borderRadius,
  padding: '20px 24px',
  cursor: 'pointer',
  transition: `all ${ds.transition.normal}`,
  boxShadow: expanded
    ? '0 2px 8px rgba(0,0,0,0.06)'
    : '0 1px 3px rgba(0,0,0,0.04)',
});

export const sectionTitleStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase' as const,
  color: ds.textDim,
  marginBottom: 24,
};

export const codeBlockStyle: React.CSSProperties = {
  background: ds.codeBg,
  border: `1px solid ${ds.codeBorder}`,
  borderRadius: ds.codeRadius,
  padding: '16px 20px',
  fontFamily: ds.fontCode,
  fontSize: 12.5,
  lineHeight: 1.65,
  color: '#1a1a1a',
  overflowX: 'auto',
  whiteSpace: 'pre',
  margin: '12px 0 0',
};

export const badgeStyle = (color: string): React.CSSProperties => ({
  display: 'inline-block',
  padding: '2px 8px',
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: '0.04em',
  borderRadius: 4,
  background: color + '14',
  color,
  textTransform: 'uppercase' as const,
});

export const expandPanelStyle = (open: boolean): React.CSSProperties => ({
  maxHeight: open ? 1200 : 0,
  opacity: open ? 1 : 0,
  overflow: 'hidden',
  transition: `max-height ${ds.transition.expand}, opacity ${ds.transition.normal}`,
});
