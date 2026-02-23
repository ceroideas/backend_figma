import React, { useState } from 'react';
import { useTheme } from '@core/theme';
import { ThemeSelector } from '@core/components';
import type { ChartSchema } from './playground.types';
import type { OverrideMap } from './playground.types';
import { ControlSection } from './controls/ControlSection';

type Tab = 'styles' | 'animation' | 'code' | 'data' | 'theme';

interface PlaygroundSidebarProps {
  schema: ChartSchema;
  styleOverrides: OverrideMap;
  motionOverrides: OverrideMap;
  styleDefaults: Record<string, unknown>;
  onOverride: (key: string, value: string | number | boolean) => void;
  codePanel?: React.ReactNode;
  dataPanel?: React.ReactNode;
}


export function PlaygroundSidebar({
  schema,
  styleOverrides,
  motionOverrides,
  styleDefaults,
  onOverride,
  codePanel,
  dataPanel,
}: PlaygroundSidebarProps) {
  const { tokens } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('styles');

  const tabs: { key: Tab; label: string }[] = [
    { key: 'styles', label: 'Styles' },
    { key: 'animation', label: 'Motion' },
    { key: 'theme', label: 'Theme' },
    { key: 'data', label: 'Data' },
    { key: 'code', label: 'Code' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: tokens.colors.surface,
        borderLeft: `1px solid ${tokens.colors.borderLight}`,
      }}
    >
      {/* Tab bar with pill styling */}
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '8px 12px',
          borderBottom: `1px solid ${tokens.colors.borderLight}`,
          flexShrink: 0,
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              padding: '6px 0',
              background: activeTab === tab.key
                ? `${tokens.colors.series.blue}15`
                : 'none',
              border: activeTab === tab.key
                ? `1px solid ${tokens.colors.series.blue}40`
                : '1px solid transparent',
              borderRadius: tokens.radii.md,
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: activeTab === tab.key ? 600 : 400,
              fontFamily: tokens.fonts.ui,
              color: activeTab === tab.key
                ? tokens.colors.series.blue
                : tokens.colors.textMuted,
              transition: 'all 0.15s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {activeTab === 'styles' && (
          <ControlSection
            controls={schema.styleControls}
            overrides={styleOverrides}
            defaults={styleDefaults}
            onOverride={onOverride}
          />
        )}
        {activeTab === 'animation' && (
          <ControlSection
            controls={schema.motionControls}
            overrides={motionOverrides}
            defaults={{}}
            onOverride={(key, value) => onOverride(`motion.${key}`, value)}
          />
        )}
        {activeTab === 'theme' && (
          <ThemeSelector variant="grid" />
        )}
        {activeTab === 'code' && codePanel}
        {activeTab === 'data' && dataPanel}
      </div>
    </div>
  );
}

