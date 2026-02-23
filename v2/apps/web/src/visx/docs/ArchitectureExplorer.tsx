import React, { useState, useCallback } from 'react';
import { DocsShell } from './DocsShell';

import { HeroSection } from './sections/HeroSection';
import { PipelineSection } from './sections/PipelineSection';
import { DataPatternsSection } from './sections/DataPatternsSection';
import { ThemeArchitectureSection } from './sections/ThemeArchitectureSection';
import { MotionFactoriesSection } from './sections/MotionFactoriesSection';
import { ServiceLayerSection } from './sections/ServiceLayerSection';

/* ═══════════════════ Architecture Page ═══════════════════ */

export function ArchitectureExplorer() {
  const [expandedLayer, setExpandedLayer] = useState<string | null>(null);
  const [expandedNode, setExpandedNode] = useState<string | null>(null);
  const [expandedPattern, setExpandedPattern] = useState<string | null>(null);
  const [expandedThemeLayer, setExpandedThemeLayer] = useState<string | null>(null);
  const [expandedFactory, setExpandedFactory] = useState<string | null>(null);
  const [expandedService, setExpandedService] = useState<string | null>(null);

  const toggle = useCallback(
    (setter: React.Dispatch<React.SetStateAction<string | null>>) =>
      (id: string) => setter(prev => prev === id ? null : id),
    [],
  );

  return (
    <DocsShell activePage="/docs">
      <HeroSection
        expandedLayer={expandedLayer}
        onToggleLayer={toggle(setExpandedLayer)}
      />
      <PipelineSection
        expandedNode={expandedNode}
        onToggleNode={toggle(setExpandedNode)}
      />
      <DataPatternsSection
        expandedPattern={expandedPattern}
        onTogglePattern={toggle(setExpandedPattern)}
      />
      <ThemeArchitectureSection
        expandedThemeLayer={expandedThemeLayer}
        onToggleThemeLayer={toggle(setExpandedThemeLayer)}
      />
      <MotionFactoriesSection
        expandedFactory={expandedFactory}
        onToggleFactory={toggle(setExpandedFactory)}
      />
      <ServiceLayerSection
        expandedService={expandedService}
        onToggleService={toggle(setExpandedService)}
      />
    </DocsShell>
  );
}
