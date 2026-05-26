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

  // 一珠（地珠）の連動トグル：梁に近い珠から順に押し上げ・離す
  const toggleEarthBead = useCallback((columnIndex: number, beadIndex: number) => {
    setState((prev) => {
      const next = prev.map((col, i) => {
        if (i !== columnIndex) return col;
        const clickedBead = col.earthBeads[beadIndex];
        const newEarthBeads = col.earthBeads.map((bead, j) => {
          if (!clickedBead.isActive) {
            // 押し上げ：index 0〜beadIndex をすべてON
            return { isActive: j <= beadIndex };
          } else {
            // 押し下げ：index beadIndex〜3 をすべてOFF
            return { isActive: j < beadIndex };
          }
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
