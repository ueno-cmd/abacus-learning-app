import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAbacus } from './useAbacus';
import { createInitialAbacusState } from '../utils/abacusCalculator';

describe('useAbacus', () => {
  it('初期値は0', () => {
    const { result } = renderHook(() => useAbacus());
    expect(result.current.value).toBe(0);
  });

  it('toggleHeavenBead で五珠をONにすると値が5になる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(0);
    });
    expect(result.current.value).toBe(5);
  });

  it('toggleHeavenBead を2回呼ぶと元に戻る', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(0);
      result.current.toggleHeavenBead(0);
    });
    expect(result.current.value).toBe(0);
  });

  it('toggleEarthBead で一珠をONにすると値が1になる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleEarthBead(0, 0);
    });
    expect(result.current.value).toBe(1);
  });

  it('十の位の五珠をONにすると値が50になる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(1);
    });
    expect(result.current.value).toBe(50);
  });

  it('resetAbacus で値が0に戻る', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(0);
      result.current.toggleEarthBead(0, 0);
      result.current.resetAbacus();
    });
    expect(result.current.value).toBe(0);
  });

  it('applySnapshot でスナップショットを適用できる', () => {
    const { result } = renderHook(() => useAbacus());
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true;
    snapshot[0].earthBeads[0].isActive = true;
    snapshot[0].earthBeads[1].isActive = true;
    act(() => {
      result.current.applySnapshot(snapshot);
    });
    expect(result.current.value).toBe(7);
  });
});
