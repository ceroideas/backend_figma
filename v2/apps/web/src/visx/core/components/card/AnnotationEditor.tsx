import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTheme } from '@core/theme';
import type {
  Annotation,
  AnnotationType,
  PointAnnotation,
  LineAnnotation,
  RangeAnnotation,
  CalloutAnnotation,
  ShapeAnnotation,
  PointMarkerShape,
  LineOrientation,
  ShapeKind,
} from '../../types/annotation';

interface AnnotationEditorProps {
  annotation: Annotation;
  position: { x: number; y: number };
  containerRect?: { width: number; height: number };
  onUpdate: (id: string, changes: Partial<Annotation>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onClose: () => void;
}

// colorPalette moved inside AnnotationEditor component to use useTheme()

const TYPE_LABELS: Record<AnnotationType, string> = {
  point: 'Point',
  line: 'Reference Line',
  range: 'Range Band',
  callout: 'Callout',
  shape: 'Shape',
};

/* ── Shared input styles (moved inside component to use useTheme()) ── */
// inputStyle and labelStyle are now created inside AnnotationEditor

const sectionStyle: React.CSSProperties = {
  marginBottom: 10,
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 6,
};

/* ── Micro components ────────────────────────────────── */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const { tokens } = useTheme();
  const labelStyle: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 600,
    color: tokens.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 3,
    display: 'block',
  };
  return (
    <div style={sectionStyle}>
      <span style={labelStyle}>{label}</span>
      {children}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const { tokens } = useTheme();
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '5px 8px',
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    border: `1px solid ${tokens.colors.borderLight}`,
    borderRadius: 4,
    outline: 'none',
    boxSizing: 'border-box',
    color: tokens.colors.textPrimary,
    background: tokens.colors.surface,
  };
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={inputStyle}
    />
  );
}

function NumberInput({
  value,
  onChange,
  step,
  min,
  max,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
}) {
  const { tokens } = useTheme();
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '5px 8px',
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    border: `1px solid ${tokens.colors.borderLight}`,
    borderRadius: 4,
    outline: 'none',
    boxSizing: 'border-box',
    color: tokens.colors.textPrimary,
    background: tokens.colors.surface,
  };
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      step={step ?? 1}
      min={min}
      max={max}
      style={{ ...inputStyle, width: '100%' }}
    />
  );
}

function ToggleButtons<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const { tokens } = useTheme();
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            flex: 1,
            padding: '4px 6px',
            fontSize: 11,
            fontFamily: tokens.fonts.ui,
            fontWeight: value === opt.value ? 600 : 400,
            color: value === opt.value ? tokens.colors.surface : tokens.colors.textSecondary,
            background: value === opt.value ? tokens.colors.series.blue : tokens.colors.surfaceAlt,
            border: `1px solid ${value === opt.value ? tokens.colors.series.blue : tokens.colors.borderLight}`,
            borderRadius: 3,
            cursor: 'pointer',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ── Type-specific editors ───────────────────────────── */

function PointFields({
  annotation,
  onUpdate,
}: {
  annotation: PointAnnotation;
  onUpdate: (changes: Partial<PointAnnotation>) => void;
}) {
  return (
    <>
      <div style={rowStyle}>
        <div style={{ flex: 1 }}>
          <Field label="X">
            <TextInput
              value={String(annotation.x)}
              onChange={(v) => onUpdate({ x: isNaN(Number(v)) ? v : Number(v) })}
            />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label="Y">
            <NumberInput value={annotation.y} onChange={(v) => onUpdate({ y: v })} step={100} />
          </Field>
        </div>
      </div>
      <Field label="Marker">
        <ToggleButtons<PointMarkerShape>
          options={[
            { value: 'circle', label: '●' },
            { value: 'diamond', label: '◆' },
            { value: 'triangle', label: '▲' },
            { value: 'cross', label: '✕' },
          ]}
          value={annotation.marker ?? 'circle'}
          onChange={(v) => onUpdate({ marker: v })}
        />
      </Field>
      <Field label="Size">
        <NumberInput
          value={annotation.markerSize ?? 8}
          onChange={(v) => onUpdate({ markerSize: v })}
          min={4}
          max={32}
        />
      </Field>
    </>
  );
}

function LineFields({
  annotation,
  onUpdate,
}: {
  annotation: LineAnnotation;
  onUpdate: (changes: Partial<LineAnnotation>) => void;
}) {
  return (
    <>
      <Field label="Orientation">
        <ToggleButtons<LineOrientation>
          options={[
            { value: 'horizontal', label: 'Horizontal' },
            { value: 'vertical', label: 'Vertical' },
          ]}
          value={annotation.orientation}
          onChange={(v) => onUpdate({ orientation: v })}
        />
      </Field>
      <Field label="Value">
        <TextInput
          value={String(annotation.value)}
          onChange={(v) => onUpdate({ value: isNaN(Number(v)) ? v : Number(v) })}
        />
      </Field>
      <div style={rowStyle}>
        <div style={{ flex: 1 }}>
          <Field label="Width">
            <NumberInput
              value={annotation.strokeWidth ?? 1.5}
              onChange={(v) => onUpdate({ strokeWidth: v })}
              step={0.5}
              min={0.5}
              max={6}
            />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label="Dash">
            <ToggleButtons
              options={[
                { value: '', label: '—' },
                { value: '6,4', label: '- -' },
                { value: '2,3', label: '···' },
              ]}
              value={annotation.strokeDasharray ?? '6,4'}
              onChange={(v) => onUpdate({ strokeDasharray: v })}
            />
          </Field>
        </div>
      </div>
    </>
  );
}

function RangeFields({
  annotation,
  onUpdate,
}: {
  annotation: RangeAnnotation;
  onUpdate: (changes: Partial<RangeAnnotation>) => void;
}) {
  return (
    <>
      <Field label="Orientation">
        <ToggleButtons<LineOrientation>
          options={[
            { value: 'horizontal', label: 'Horizontal' },
            { value: 'vertical', label: 'Vertical' },
          ]}
          value={annotation.orientation}
          onChange={(v) => onUpdate({ orientation: v })}
        />
      </Field>
      <div style={rowStyle}>
        <div style={{ flex: 1 }}>
          <Field label="From">
            <TextInput
              value={String(annotation.from)}
              onChange={(v) => onUpdate({ from: isNaN(Number(v)) ? v : Number(v) })}
            />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label="To">
            <TextInput
              value={String(annotation.to)}
              onChange={(v) => onUpdate({ to: isNaN(Number(v)) ? v : Number(v) })}
            />
          </Field>
        </div>
      </div>
    </>
  );
}

function CalloutFields({
  annotation,
  onUpdate,
}: {
  annotation: CalloutAnnotation;
  onUpdate: (changes: Partial<CalloutAnnotation>) => void;
}) {
  return (
    <>
      <div style={rowStyle}>
        <div style={{ flex: 1 }}>
          <Field label="X">
            <TextInput
              value={String(annotation.x)}
              onChange={(v) => onUpdate({ x: isNaN(Number(v)) ? v : Number(v) })}
            />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label="Y">
            <NumberInput value={annotation.y} onChange={(v) => onUpdate({ y: v })} step={100} />
          </Field>
        </div>
      </div>
      <Field label="Title">
        <TextInput
          value={annotation.title ?? ''}
          onChange={(v) => onUpdate({ title: v })}
          placeholder="Title text"
        />
      </Field>
      <Field label="Subtitle">
        <TextInput
          value={annotation.subtitle ?? ''}
          onChange={(v) => onUpdate({ subtitle: v })}
          placeholder="Secondary text"
        />
      </Field>
    </>
  );
}

function ShapeFields({
  annotation,
  onUpdate,
}: {
  annotation: ShapeAnnotation;
  onUpdate: (changes: Partial<ShapeAnnotation>) => void;
}) {
  return (
    <>
      <Field label="Shape">
        <ToggleButtons<ShapeKind>
          options={[
            { value: 'circle', label: 'Circle' },
            { value: 'rect', label: 'Rectangle' },
          ]}
          value={annotation.shape}
          onChange={(v) => onUpdate({ shape: v })}
        />
      </Field>
      <div style={rowStyle}>
        <div style={{ flex: 1 }}>
          <Field label="X">
            <TextInput
              value={String(annotation.x)}
              onChange={(v) => onUpdate({ x: isNaN(Number(v)) ? v : Number(v) })}
            />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label="Y">
            <NumberInput value={annotation.y} onChange={(v) => onUpdate({ y: v })} step={100} />
          </Field>
        </div>
      </div>
      {annotation.shape === 'circle' ? (
        <Field label="Radius (px)">
          <NumberInput
            value={annotation.radiusPx ?? 20}
            onChange={(v) => onUpdate({ radiusPx: v })}
            min={4}
            max={100}
          />
        </Field>
      ) : (
        <div style={rowStyle}>
          <div style={{ flex: 1 }}>
            <Field label="Width (px)">
              <NumberInput
                value={annotation.widthPx ?? 40}
                onChange={(v) => onUpdate({ widthPx: v })}
                min={8}
              />
            </Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label="Height (px)">
              <NumberInput
                value={annotation.heightPx ?? 30}
                onChange={(v) => onUpdate({ heightPx: v })}
                min={8}
              />
            </Field>
          </div>
        </div>
      )}
    </>
  );
}

/* ── Main editor ─────────────────────────────────────── */

export function AnnotationEditor({
  annotation,
  position,
  containerRect,
  onUpdate,
  onDelete,
  onDuplicate,
  onClose,
}: AnnotationEditorProps) {
  const { tokens } = useTheme();
  const [localLabel, setLocalLabel] = useState(annotation.label ?? '');
  const ref = useRef<HTMLDivElement>(null);

  const colorPalette = [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.cyan,
    tokens.colors.series.emerald,
    tokens.colors.series.amber,
    tokens.colors.series.red,
    tokens.colors.series.violet,
    tokens.colors.series.pink,
  ];

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '5px 8px',
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    border: `1px solid ${tokens.colors.borderLight}`,
    borderRadius: 4,
    outline: 'none',
    boxSizing: 'border-box',
    color: tokens.colors.textPrimary,
    background: tokens.colors.surface,
  };

  const actionBtnStyle: React.CSSProperties = {
    flex: 1,
    padding: '5px 0',
    fontSize: 11,
    fontWeight: 500,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textSecondary,
    background: tokens.colors.surface,
    border: `1px solid ${tokens.colors.borderLight}`,
    borderRadius: 4,
    cursor: 'pointer',
  };

  // Sync label when annotation changes
  useEffect(() => {
    setLocalLabel(annotation.label ?? '');
  }, [annotation.id, annotation.label]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.key === 'Delete' || e.key === 'Backspace') && document.activeElement?.tagName !== 'INPUT') {
        onDelete(annotation.id);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [annotation.id, onClose, onDelete]);

  const commitLabel = useCallback(() => {
    if (localLabel !== (annotation.label ?? '')) {
      onUpdate(annotation.id, { label: localLabel } as Partial<Annotation>);
    }
  }, [localLabel, annotation.id, annotation.label, onUpdate]);

  const update = useCallback(
    (changes: Record<string, unknown>) => {
      onUpdate(annotation.id, changes as Partial<Annotation>);
    },
    [annotation.id, onUpdate],
  );

  // Compute safe position: keep editor within container bounds
  const EDITOR_W = 240;
  const EDITOR_H = 420;
  let left = position.x + 16;
  let top = position.y - 20;

  if (containerRect) {
    if (left + EDITOR_W > containerRect.width) left = position.x - EDITOR_W - 16;
    if (top + EDITOR_H > containerRect.height) top = containerRect.height - EDITOR_H - 8;
    if (left < 4) left = 4;
    if (top < 4) top = 4;
  }

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left,
        top,
        zIndex: tokens.zIndex.annotation,
        width: EDITOR_W,
        background: tokens.colors.surface,
        border: `1px solid ${tokens.colors.border}`,
        borderRadius: 8,
        boxShadow: tokens.shadows.dropdown,
        fontFamily: tokens.fonts.ui,
        overflow: 'hidden',
      }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          background: tokens.colors.surfaceAlt,
          borderBottom: `1px solid ${tokens.colors.borderLight}`,
        }}
      >
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: tokens.colors.textPrimary,
          }}
        >
          {TYPE_LABELS[annotation.type]}
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: tokens.colors.textMuted,
            fontSize: 16,
            padding: '0 2px',
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>

      <div style={{ padding: '10px 12px', maxHeight: 360, overflowY: 'auto' }}>
        {/* Label */}
        <Field label="Label">
          <input
            type="text"
            value={localLabel}
            onChange={(e) => setLocalLabel(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={(e) => e.key === 'Enter' && commitLabel()}
            placeholder="Annotation label"
            style={inputStyle}
          />
        </Field>

        {/* Type-specific fields */}
        {annotation.type === 'point' && (
          <PointFields annotation={annotation} onUpdate={update} />
        )}
        {annotation.type === 'line' && (
          <LineFields annotation={annotation} onUpdate={update} />
        )}
        {annotation.type === 'range' && (
          <RangeFields annotation={annotation} onUpdate={update} />
        )}
        {annotation.type === 'callout' && (
          <CalloutFields annotation={annotation} onUpdate={update} />
        )}
        {annotation.type === 'shape' && (
          <ShapeFields annotation={annotation} onUpdate={update} />
        )}

        {/* Color */}
        <Field label="Color">
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {colorPalette.map((c) => (
              <button
                key={c}
                onClick={() => update({ color: c })}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  border: annotation.color === c
                    ? `2px solid ${tokens.colors.textPrimary}`
                    : '2px solid transparent',
                  background: c,
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'transform 0.1s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              />
            ))}
          </div>
        </Field>

        {/* Opacity */}
        <Field label={`Opacity: ${Math.round((annotation.opacity ?? 0.85) * 100)}%`}>
          <input
            type="range"
            min={10}
            max={100}
            value={Math.round((annotation.opacity ?? 0.85) * 100)}
            onChange={(e) => update({ opacity: Number(e.target.value) / 100 })}
            style={{ width: '100%', accentColor: tokens.colors.series.blue }}
          />
        </Field>
      </div>

      {/* Actions */}
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '8px 12px',
          borderTop: `1px solid ${tokens.colors.borderLight}`,
          background: tokens.colors.surfaceAlt,
        }}
      >
        <button
          onClick={() => update({ visible: annotation.visible === false })}
          style={actionBtnStyle}
        >
          {annotation.visible === false ? 'Show' : 'Hide'}
        </button>
        <button onClick={() => onDuplicate(annotation.id)} style={actionBtnStyle}>
          Duplicate
        </button>
        <button
          onClick={() => onDelete(annotation.id)}
          style={{ ...actionBtnStyle, color: tokens.colors.negative, borderColor: tokens.colors.negative + '44' }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

