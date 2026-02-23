import React from 'react';
import type { ControlDescriptor } from '../playground.types';
import { ColorPicker } from './ColorPicker';
import { SliderControl } from './SliderControl';
import { ToggleControl } from './ToggleControl';
import { DropdownControl } from './DropdownControl';
import { ControlGroup } from './ControlGroup';
import { getNestedValue } from '../utils/deepMerge';

interface ControlSectionProps {
  controls: ControlDescriptor[];
  overrides: Record<string, string | number | boolean>;
  defaults: Record<string, unknown>;
  onOverride: (key: string, value: string | number | boolean) => void;
}

export function ControlSection({ controls, overrides, defaults, onOverride }: ControlSectionProps) {
  // Group controls by category
  const grouped: Record<string, ControlDescriptor[]> = {};
  for (const ctrl of controls) {
    if (!grouped[ctrl.category]) grouped[ctrl.category] = [];
    grouped[ctrl.category].push(ctrl);
  }

  return (
    <>
      {Object.entries(grouped).map(([category, ctrls]) => (
        <ControlGroup key={category} title={category}>
          {ctrls.map((ctrl) => {
            const currentValue = ctrl.key in overrides
              ? overrides[ctrl.key]
              : getNestedValue(defaults, ctrl.key);

            switch (ctrl.type) {
              case 'color':
                return (
                  <ColorPicker
                    key={ctrl.key}
                    label={ctrl.label}
                    value={String(currentValue ?? '#000000')}
                    onChange={(v) => onOverride(ctrl.key, v)}
                  />
                );
              case 'number':
                return (
                  <SliderControl
                    key={ctrl.key}
                    label={ctrl.label}
                    value={Number(currentValue ?? ctrl.min ?? 0)}
                    min={ctrl.min ?? 0}
                    max={ctrl.max ?? 100}
                    step={ctrl.step ?? 1}
                    onChange={(v) => onOverride(ctrl.key, v)}
                  />
                );
              case 'toggle':
                return (
                  <ToggleControl
                    key={ctrl.key}
                    label={ctrl.label}
                    value={Boolean(currentValue)}
                    onChange={(v) => onOverride(ctrl.key, v)}
                  />
                );
              case 'dropdown':
                return (
                  <DropdownControl
                    key={ctrl.key}
                    label={ctrl.label}
                    value={String(currentValue ?? '')}
                    options={ctrl.options ?? []}
                    onChange={(v) => onOverride(ctrl.key, v)}
                  />
                );
              default:
                return null;
            }
          })}
        </ControlGroup>
      ))}
    </>
  );
}
