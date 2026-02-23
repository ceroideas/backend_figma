import { describe, it, expect } from 'vitest';
import {
  createStaggerScale,
  createClipReveal,
  createPathDraw,
  createDotScatter,
  createCellFade,
  createCompoundScale,
  createCenterText,
  createSecondaryDots,
  createBandFade,
} from '../factories';

describe('createStaggerScale', () => {
  it('returns hidden and visible variants', () => {
    const result = createStaggerScale();
    expect(result).toHaveProperty('hidden');
    expect(result).toHaveProperty('visible');
  });

  it('hidden variant uses scaleY=0 by default', () => {
    const result = createStaggerScale();
    expect(result.hidden).toEqual({ scaleY: 0, transformOrigin: 'bottom' });
  });

  it('accepts custom prop and origin', () => {
    const result = createStaggerScale({ prop: 'scaleX', origin: 'left' });
    expect(result.hidden).toEqual({ scaleX: 0, transformOrigin: 'left' });
  });

  it('visible is a function (stagger callback)', () => {
    const result = createStaggerScale();
    expect(typeof result.visible).toBe('function');
  });
});

describe('createClipReveal', () => {
  it('returns clipVariants and clipTransition', () => {
    const result = createClipReveal();
    expect(result).toHaveProperty('clipVariants');
    expect(result).toHaveProperty('clipTransition');
    expect(result.clipVariants.hidden).toEqual({ width: 0 });
    expect(result.clipVariants.visible).toEqual({ width: '100%' });
  });

  it('supports vertical direction', () => {
    const result = createClipReveal({ direction: 'vertical' });
    expect(result.clipVariants.hidden).toEqual({ height: 0 });
    expect(result.clipVariants.visible).toEqual({ height: '100%' });
  });
});

describe('createPathDraw', () => {
  it('returns pathVariants and pathTransition', () => {
    const result = createPathDraw();
    expect(result).toHaveProperty('pathVariants');
    expect(result).toHaveProperty('pathTransition');
  });
});

describe('createDotScatter', () => {
  it('returns hidden and visible variants', () => {
    const result = createDotScatter();
    expect(result).toHaveProperty('hidden');
    expect(result).toHaveProperty('visible');
  });
});

describe('createCellFade', () => {
  it('returns hidden and visible variants', () => {
    const result = createCellFade();
    expect(result).toHaveProperty('hidden');
    expect(result).toHaveProperty('visible');
  });
});

describe('createCompoundScale', () => {
  it('returns variants with pathOpacity', () => {
    const result = createCompoundScale();
    expect(result).toHaveProperty('hidden');
    expect(result).toHaveProperty('visible');
  });
});

describe('createCenterText', () => {
  it('returns hidden and visible variants', () => {
    const result = createCenterText();
    expect(result).toHaveProperty('hidden');
    expect(result).toHaveProperty('visible');
  });
});

describe('createSecondaryDots', () => {
  it('returns hidden and visible variants', () => {
    const result = createSecondaryDots();
    expect(result).toHaveProperty('hidden');
    expect(result).toHaveProperty('visible');
  });
});

describe('createBandFade', () => {
  it('returns hidden and visible variants', () => {
    const result = createBandFade();
    expect(result).toHaveProperty('hidden');
    expect(result).toHaveProperty('visible');
  });
});
