import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createNestedDonutStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  /**
   * Color mapping: each top-level category gets a bold base hue.
   * Middle and outer rings derive progressively lighter tints.
   */
  const parentColorMap: Record<string, string> = {
    Digital: tokens.colors.series.blue,
    Traditional: tokens.colors.series.teal,
    Experiential: tokens.colors.series.emerald,
  };

  const middleColorMap: Record<string, string> = {
    'Social Media': tokens.colors.series.blue,
    'SEM/SEO': tokens.colors.series.cyan,
    Email: tokens.colors.series.sky,
    TV: tokens.colors.series.teal,
    Print: tokens.colors.series.green,
    Radio: tokens.colors.series.rose,
    Events: tokens.colors.series.emerald,
    Sponsorship: tokens.colors.series.amber,
  };

  const outerColorMap: Record<string, string> = {
    Instagram: tokens.colors.series.blue,
    TikTok: tokens.colors.series.cyan,
    LinkedIn: tokens.colors.series.sky,
    'Google Ads': tokens.colors.series.blue,
    'Organic SEO': tokens.colors.series.cyan,
    Newsletters: tokens.colors.series.sky,
    'Drip Campaigns': tokens.colors.series.green,
    Broadcast: tokens.colors.series.teal,
    Streaming: tokens.colors.series.green,
    Magazines: tokens.colors.series.teal,
    Newspapers: tokens.colors.series.green,
    Podcasts: tokens.colors.series.rose,
    'Trade Shows': tokens.colors.series.emerald,
    Activations: tokens.colors.series.amber,
    Sports: tokens.colors.series.emerald,
    Arts: tokens.colors.series.amber,
  };

  return {
    ...chartTheme,

    /** Color lookup per ring */
    parentColorMap,
    middleColorMap,
    outerColorMap,

    /** Ring geometry (fractions of total radius) */
    centerHoleRatio: 0.30,
    innerRingRatio: 0.20,
    middleRingRatio: 0.25,
    outerRingRatio: 0.25,

    /** Segment stroke */
    arcStroke: tokens.colors.surface,
    arcStrokeWidth: 1,

    /** Center label */
    centerLabel: {
      fill: tokens.colors.textPrimary,
      fontSize: 15,
      fontFamily: tokens.fonts.ui,
      fontWeight: 700,
    },
    centerSub: {
      fill: tokens.colors.textMuted,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 400,
    },

    /** Legend */
    legend: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textSecondary,
    },
  } as const;
}

export const nestedDonutStyles = createNestedDonutStyles();
