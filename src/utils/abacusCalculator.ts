import type { ColumnState, AbacusState } from '../types/abacus';
import { ABACUS_DIGITS } from '../constants/appConfig';

// 1桁の珠状態から数値を計算（0〜9）
export function calcColumnValue(column: ColumnState): number {
  const heavenValue = column.heavenBead.isActive ? 5 : 0;
  const earthValue = column.earthBeads.filter((b) => b.isActive).length;
  return heavenValue + earthValue;
}

// そろばん全体の値を計算
export function calcAbacusValue(state: AbacusState): number {
  return state.reduce((total, column, index) => {
    return total + calcColumnValue(column) * Math.pow(10, index);
  }, 0);
}

// 初期状態（全珠OFF）を生成
export function createInitialAbacusState(): AbacusState {
  const createColumn = (): ColumnState => ({
    heavenBead: { isActive: false },
    earthBeads: [
      { isActive: false },
      { isActive: false },
      { isActive: false },
      { isActive: false },
    ],
  });
  return Array.from({ length: ABACUS_DIGITS }, createColumn) as AbacusState;
}
