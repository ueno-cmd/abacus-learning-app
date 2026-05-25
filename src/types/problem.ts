// 将来の問題集機能向け型定義（今回は実装しない）
export type OperationType = 'add' | 'subtract' | 'multiply' | 'divide';

export interface Question {
  operand1: number;
  operand2: number;
  operationType: OperationType;
  answer: number;
}
