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

  it('toggleEarthBead で index 2 をONにすると index 0〜2 が全てONになる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleEarthBead(0, 2);
    });
    // index 0,1,2 がON → 値3
    expect(result.current.value).toBe(3);
    const col = result.current.state[0];
    expect(col.earthBeads[0].isActive).toBe(true);
    expect(col.earthBeads[1].isActive).toBe(true);
    expect(col.earthBeads[2].isActive).toBe(true);
    expect(col.earthBeads[3].isActive).toBe(false);
  });

  it('toggleEarthBead でON状態の index 1 をクリックすると index 1〜3 がOFFになる', () => {
    const { result } = renderHook(() => useAbacus());
    // まず index 2 まで上げて値3にする
    act(() => {
      result.current.toggleEarthBead(0, 2);
    });
    // index 1 をクリック（active → OFF方向）
    act(() => {
      result.current.toggleEarthBead(0, 1);
    });
    // index 0 のみON → 値1
    expect(result.current.value).toBe(1);
    const col = result.current.state[0];
    expect(col.earthBeads[0].isActive).toBe(true);
    expect(col.earthBeads[1].isActive).toBe(false);
    expect(col.earthBeads[2].isActive).toBe(false);
    expect(col.earthBeads[3].isActive).toBe(false);
  });

  it('toggleEarthBead で index 0 をONにすると値が1になる（既存テストと連動ロジックの整合）', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleEarthBead(0, 0);
    });
    expect(result.current.value).toBe(1);
    expect(result.current.state[0].earthBeads[0].isActive).toBe(true);
    expect(result.current.state[0].earthBeads[1].isActive).toBe(false);
  });
});
