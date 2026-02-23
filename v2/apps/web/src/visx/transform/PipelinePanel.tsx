import React, { useState, useMemo, useCallback } from 'react';
import type { TransformStep, TransformPipeline } from '@core/data';
import { applyPipeline } from '@core/data';
import { StepChip } from './StepChip';
import { StepBuilder } from './StepBuilder';
import type { Row } from './InputZone';

interface Props {
  rows: Row[];
  steps: TransformStep[];
  columns: string[];
  onStepsChange: (steps: TransformStep[]) => void;
  tokens: Record<string, any>;
}

export function PipelinePanel({ rows, steps, columns, onStepsChange, tokens }: Props) {
  const [addingStep, setAddingStep] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const font = tokens.fonts?.ui || "'Inter', sans-serif";

  // Compute intermediate row counts for each step
  const stepRowCounts = useMemo(() => {
    if (!rows || rows.length === 0 || steps.length === 0) return [];
    const counts: number[] = [];
    for (let i = 0; i < steps.length; i++) {
      try {
        const pipeline: TransformPipeline = { steps: steps.slice(0, i + 1) };
        const intermediate = applyPipeline(rows as Record<string, string | number>[], pipeline);
        counts.push(intermediate.length);
      } catch {
        counts.push(-1);
      }
    }
    return counts;
  }, [rows, steps]);

  const removeStep = useCallback((index: number) => {
    onStepsChange(steps.filter((_, i) => i !== index));
  }, [steps, onStepsChange]);

  const moveStep = useCallback((from: number, to: number) => {
    if (to < 0 || to >= steps.length) return;
    const next = [...steps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onStepsChange(next);
  }, [steps, onStepsChange]);

  const addStep = useCallback((step: TransformStep) => {
    onStepsChange([...steps, step]);
    setAddingStep(false);
  }, [steps, onStepsChange]);

  const saveEditedStep = useCallback((step: TransformStep) => {
    if (editingIndex == null) return;
    const next = [...steps];
    next[editingIndex] = step;
    onStepsChange(next);
    setEditingIndex(null);
  }, [steps, editingIndex, onStepsChange]);

  return (
    <div style={{ padding: '12px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors?.textSecondary || '#4a4a4a' }}>
        Pipeline
      </div>

      {/* Step chips */}
      {steps.map((step, i) => (
        editingIndex === i ? (
          <StepBuilder
            key={`edit-${i}`}
            columns={columns}
            onAdd={saveEditedStep}
            onCancel={() => setEditingIndex(null)}
            tokens={tokens}
            initialStep={step}
          />
        ) : (
          <StepChip
            key={i}
            step={step}
            index={i}
            totalSteps={steps.length}
            rowCount={stepRowCounts[i] >= 0 ? stepRowCounts[i] : undefined}
            onRemove={() => removeStep(i)}
            onEdit={() => { setEditingIndex(i); setAddingStep(false); }}
            onMoveUp={() => moveStep(i, i - 1)}
            onMoveDown={() => moveStep(i, i + 1)}
            tokens={tokens}
          />
        )
      ))}

      {steps.length === 0 && !addingStep && (
        <div style={{ fontSize: 12, color: tokens.colors?.textMuted || '#888', padding: '8px 0' }}>
          No transforms applied. Add a step to transform the data.
        </div>
      )}

      {/* Step builder */}
      {addingStep ? (
        <StepBuilder
          columns={columns}
          onAdd={addStep}
          onCancel={() => setAddingStep(false)}
          tokens={tokens}
        />
      ) : editingIndex == null ? (
        <button
          onClick={() => setAddingStep(true)}
          style={{
            padding: '8px 12px', fontSize: 12, fontWeight: 600, fontFamily: font,
            background: tokens.colors?.series?.blue || '#014d64', color: '#fff',
            border: 'none', borderRadius: 2, cursor: 'pointer',
          }}
        >
          + Add Step
        </button>
      ) : null}
    </div>
  );
}
