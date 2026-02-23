import type { ThemeTokens } from '@core/theme/themeTypes';

/**
 * Maps the app's ThemeTokens to Mermaid's themeVariables so diagrams
 * rendered in the chat visually match the active theme.
 */
export function createMermaidConfig(tokens: ThemeTokens) {
  const s = tokens.colors.series;

  return {
    theme: 'base' as const,
    themeVariables: {
      fontFamily: tokens.fonts.ui,
      fontSize: '12px',

      // --- core palette ---
      primaryColor: s.blue,
      primaryTextColor: tokens.colors.surface,
      primaryBorderColor: s.blue,
      secondaryColor: s.teal,
      secondaryTextColor: tokens.colors.surface,
      secondaryBorderColor: s.teal,
      tertiaryColor: tokens.colors.surfaceAlt,
      tertiaryTextColor: tokens.colors.textPrimary,
      tertiaryBorderColor: tokens.colors.border,

      // --- backgrounds ---
      background: tokens.colors.surface,
      mainBkg: s.blue,
      nodeBkg: s.blue,

      // --- lines & edges ---
      lineColor: tokens.colors.textMuted,

      // --- text ---
      textColor: tokens.colors.textPrimary,

      // --- notes / labels ---
      noteBkgColor: tokens.colors.surfaceAlt,
      noteTextColor: tokens.colors.textPrimary,
      noteBorderColor: tokens.colors.border,

      // --- clusters / subgraphs ---
      clusterBkg: tokens.colors.surfaceAlt,
      clusterBorder: tokens.colors.border,

      // --- sequence diagram ---
      actorBkg: s.blue,
      actorTextColor: tokens.colors.surface,
      actorBorder: s.blue,
      signalColor: tokens.colors.textPrimary,
      labelBoxBkgColor: tokens.colors.surfaceAlt,
      labelTextColor: tokens.colors.textPrimary,

      // --- pie / donut ---
      pie1: s.blue,
      pie2: s.teal,
      pie3: s.cyan,
      pie4: s.emerald,
      pie5: s.amber,
      pie6: s.violet,
      pie7: s.orange,
      pie8: s.pink,
    },
    themeCSS: `
      /* Economist style: sharp geometry, no rounded corners */
      .node rect, .node polygon { rx: 0; ry: 0; }
      .cluster rect { rx: 0; ry: 0; }
      .edgeLabel { font-size: 11px; }
      .actor { stroke-width: 1; }
      .messageText { font-size: 12px; }
    `,
  };
}
