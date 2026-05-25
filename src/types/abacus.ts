export interface BeadState {
  isActive: boolean;
}

export interface ColumnState {
  heavenBead: BeadState;
  earthBeads: [BeadState, BeadState, BeadState, BeadState];
}

// 5桁固定（インデックス0が一の位、4が万の位）
export type AbacusState = [ColumnState, ColumnState, ColumnState, ColumnState, ColumnState];

// チュートリアル用の目標珠状態
export type AbacusSnapshot = AbacusState;

export interface TimerConfig {
  hours: number;
  minutes: number;
  seconds: number;
}
