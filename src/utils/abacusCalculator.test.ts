import { describe, it, expect } from 'vitest';
import { calcColumnValue, calcAbacusValue, createInitialAbacusState } from './abacusCalculator';
import type { ColumnState } from '../types/abacus';

describe('calcColumnValue', () => {
  it('全珠OFFのとき0を返す', () => {
    const column: ColumnState = {
      heavenBead: { isActive: false },
      earthBeads: [
        { isActive: false },
        { isActive: false },
        { isActive: false },
        { isActive: false },
      ],
    };
    expect(calcColumnValue(column)).toBe(0);
  });

  it('五珠ONのとき5を返す', () => {
    const column: ColumnState = {
      heavenBead: { isActive: true },
      earthBeads: [
        { isActive: false },
        { isActive: false },
        { isActive: false },
        { isActive: false },
      ],
    };
    expect(calcColumnValue(column)).toBe(5);
  });

  it('一珠3個ONのとき3を返す', () => {
    const column: ColumnState = {
      heavenBead: { isActive: false },
      earthBeads: [
        { isActive: true },
        { isActive: true },
        { isActive: true },
        { isActive: false },
      ],
    };
    expect(calcColumnValue(column)).toBe(3);
  });

  it('五珠ON + 一珠2個ONのとき7を返す', () => {
    const column: ColumnState = {
      heavenBead: { isActive: true },
      earthBeads: [
        { isActive: true },
        { isActive: true },
        { isActive: false },
        { isActive: false },
      ],
    };
    expect(calcColumnValue(column)).toBe(7);
  });

  it('全珠ONのとき9を返す', () => {
    const column: ColumnState = {
      heavenBead: { isActive: true },
      earthBeads: [
        { isActive: true },
        { isActive: true },
        { isActive: true },
        { isActive: true },
      ],
    };
    expect(calcColumnValue(column)).toBe(9);
  });
});

describe('calcAbacusValue', () => {
  it('全珠OFFのとき0を返す', () => {
    const state = createInitialAbacusState();
    expect(calcAbacusValue(state)).toBe(0);
  });

  it('一の位が3のとき3を返す', () => {
    const state = createInitialAbacusState();
    state[0].earthBeads[0].isActive = true;
    state[0].earthBeads[1].isActive = true;
    state[0].earthBeads[2].isActive = true;
    expect(calcAbacusValue(state)).toBe(3);
  });

  it('十の位が1のとき10を返す', () => {
    const state = createInitialAbacusState();
    state[1].earthBeads[0].isActive = true;
    expect(calcAbacusValue(state)).toBe(10);
  });

  it('12345を正しく計算する', () => {
    const state = createInitialAbacusState();
    state[0].heavenBead.isActive = true;
    state[1].earthBeads[0].isActive = true;
    state[1].earthBeads[1].isActive = true;
    state[1].earthBeads[2].isActive = true;
    state[1].earthBeads[3].isActive = true;
    state[2].earthBeads[0].isActive = true;
    state[2].earthBeads[1].isActive = true;
    state[2].earthBeads[2].isActive = true;
    state[3].earthBeads[0].isActive = true;
    state[3].earthBeads[1].isActive = true;
    state[4].earthBeads[0].isActive = true;
    expect(calcAbacusValue(state)).toBe(12345);
  });
});

describe('createInitialAbacusState', () => {
  it('5桁のAbacusStateを返す', () => {
    const state = createInitialAbacusState();
    expect(state).toHaveLength(5);
  });

  it('全珠がisActive: falseである', () => {
    const state = createInitialAbacusState();
    for (const column of state) {
      expect(column.heavenBead.isActive).toBe(false);
      for (const bead of column.earthBeads) {
        expect(bead.isActive).toBe(false);
      }
    }
  });
});
