import { useState, useCallback } from 'react';
import type { AbacusState, AbacusSnapshot } from '../types/abacus';
import { createInitialAbacusState, calcAbacusValue } from '../utils/abacusCalculator';

export function useAbacus() {
  const [state, setState] = useState<AbacusState>(createInitialAbacusState);

  // 現在のそろばんの値を計算
  const value = calcAbacusValue(state);

  // 五珠（天珠）のON/OFFを切り替える
  const toggleHeavenBead = useCallback((columnIndex: number) => {
    setState((prev) => {
      const next = prev.map((col, i) => {
        if (i !== columnIndex) return col;
        return {
          ...col,
          heavenBead: { isActive: !col.heavenBead.isActive },
        };
      }) as AbacusState;
      return next;
    });
  }, []);

  // 一珠（地珠）のON/OFFを切り替える
  const toggleEarthBead = useCallback((columnIndex: number, beadIndex: number) => {
    setState((prev) => {
      const next = prev.map((col, i) => {
        if (i !== columnIndex) return col;
        const newEarthBeads = col.earthBeads.map((bead, j) => {
          if (j !== beadIndex) return bead;
          return { isActive: !bead.isActive };
        }) as typeof col.earthBeads;
        return { ...col, earthBeads: newEarthBeads };
      }) as AbacusState;
      return next;
    });
  }, []);

  // そろばんを初期状態（全珠OFF）にリセットする
  const resetAbacus = useCallback(() => {
    setState(createInitialAbacusState());
  }, []);

  // スナップショットのディープコピーを適用する
  const applySnapshot = useCallback((snapshot: AbacusSnapshot) => {
    setState(
      snapshot.map((col) => ({
        heavenBead: { ...col.heavenBead },
        earthBeads: col.earthBeads.map((b) => ({ ...b })) as typeof col.earthBeads,
      })) as AbacusState
    );
  }, []);

  return { state, value, toggleHeavenBead, toggleEarthBead, resetAbacus, applySnapshot };
}
