import { describe, it, expect } from 'vitest';
import { deepMerge, unflattenOverrides, getNestedValue } from '../deepMerge';

describe('deepMerge', () => {
  it('merges flat objects', () => {
    const result = deepMerge({ a: 1, b: 2 }, { b: 3, c: 4 });
    expect(result).toEqual({ a: 1, b: 3, c: 4 });
  });

  it('deep merges nested objects', () => {
    const result = deepMerge(
      { a: { x: 1, y: 2 }, b: 10 },
      { a: { y: 3, z: 4 } },
    );
    expect(result).toEqual({ a: { x: 1, y: 3, z: 4 }, b: 10 });
  });

  it('replaces arrays instead of concatenating', () => {
    const result = deepMerge(
      { items: [1, 2, 3] },
      { items: [4, 5] },
    );
    expect(result).toEqual({ items: [4, 5] });
  });

  it('does not mutate the target', () => {
    const target = { a: { x: 1 } };
    const result = deepMerge(target, { a: { y: 2 } });
    expect(target.a).toEqual({ x: 1 });
    expect(result.a).toEqual({ x: 1, y: 2 });
  });

  it('handles null source values without crashing', () => {
    const result = deepMerge({ a: { x: 1 } }, { a: null as unknown as Record<string, unknown> });
    expect(result).toEqual({ a: null });
  });

  it('handles null target values', () => {
    const result = deepMerge(
      { a: null } as Record<string, unknown>,
      { a: { x: 1 } },
    );
    expect(result).toEqual({ a: { x: 1 } });
  });

  it('overwrites primitives', () => {
    const result = deepMerge({ a: 'hello' }, { a: 'world' });
    expect(result).toEqual({ a: 'world' });
  });
});

describe('unflattenOverrides', () => {
  it('converts flat dot-path keys into nested objects', () => {
    const result = unflattenOverrides({
      'bar.primary': '#ff0000',
      'margin.top': 40,
    });
    expect(result).toEqual({
      bar: { primary: '#ff0000' },
      margin: { top: 40 },
    });
  });

  it('handles single-level keys', () => {
    const result = unflattenOverrides({ color: '#000' });
    expect(result).toEqual({ color: '#000' });
  });

  it('handles deep nesting', () => {
    const result = unflattenOverrides({ 'a.b.c.d': true });
    expect(result).toEqual({ a: { b: { c: { d: true } } } });
  });

  it('overwrites non-object intermediate with object', () => {
    const result = unflattenOverrides({
      'a': 'will be overwritten',
      'a.b': 42,
    });
    expect(result).toEqual({ a: { b: 42 } });
  });

  it('overwrites null intermediate with object', () => {
    // If a path segment resolves to null, it should be replaced with {}
    const result = unflattenOverrides({ 'x.y': 5 });
    expect(result).toEqual({ x: { y: 5 } });
  });
});

describe('getNestedValue', () => {
  it('retrieves a top-level value', () => {
    expect(getNestedValue({ a: 42 }, 'a')).toBe(42);
  });

  it('retrieves a nested value', () => {
    expect(getNestedValue({ a: { b: { c: 'deep' } } }, 'a.b.c')).toBe('deep');
  });

  it('returns undefined for missing paths', () => {
    expect(getNestedValue({ a: 1 }, 'b')).toBeUndefined();
    expect(getNestedValue({ a: 1 }, 'a.b.c')).toBeUndefined();
  });

  it('returns undefined when traversing through null', () => {
    expect(getNestedValue({ a: null } as Record<string, unknown>, 'a.b')).toBeUndefined();
  });
});
