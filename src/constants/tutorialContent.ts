import type { AbacusSnapshot } from '../types/abacus';
import type { OperationType } from '../types/problem';
import { createInitialAbacusState } from '../utils/abacusCalculator';

export interface TutorialStep {
  title: string;
  description: string;
  abacusSnapshot?: AbacusSnapshot;
}

export interface TutorialChapter {
  operationType: OperationType;
  label: string;
  steps: TutorialStep[];
}

// 数値からAbacusSnapshotを生成するヘルパー
function makeSnapshot(value: number): AbacusSnapshot {
  const state = createInitialAbacusState();
  let remaining = value;
  for (let col = 0; col < 5; col++) {
    const digit = remaining % 10;
    remaining = Math.floor(remaining / 10);
    if (digit >= 5) {
      state[col].heavenBead.isActive = true;
    }
    const earthCount = digit >= 5 ? digit - 5 : digit;
    for (let b = 0; b < earthCount; b++) {
      state[col].earthBeads[b].isActive = true;
    }
  }
  return state;
}

export const TUTORIAL_CHAPTERS: TutorialChapter[] = [
  {
    operationType: 'add',
    label: 'たし算',
    steps: [
      {
        title: 'たし算の基本',
        description: 'そろばんでたし算をするときは、足す数の分だけ珠を上げます。まず「3」をそろばんに置いてみましょう。一の位の一珠を3個上げます。',
        abacusSnapshot: makeSnapshot(3),
      },
      {
        title: '3 ＋ 2 をやってみよう',
        description: '「3」が置けたら、さらに「2」を足します。一珠をあと2個上げましょう。合計5個になったら…珠の置き換えが必要です！',
        abacusSnapshot: makeSnapshot(5),
      },
      {
        title: '珠の置き換え（繰り上がり）',
        description: '一珠が5個になったら、五珠1個と交換します。一珠を全部下げて、五珠を1個上げましょう。これで「5」になります。',
        abacusSnapshot: makeSnapshot(5),
      },
      {
        title: '5 ＋ 4 をやってみよう',
        description: '「5」の状態で「4」を足します。一珠を4個上げましょう。これで「9」になります。',
        abacusSnapshot: makeSnapshot(9),
      },
      {
        title: '9 ＋ 1（十の位への繰り上がり）',
        description: '「9」に「1」を足すと「10」になります。一の位の珠を全部下げて、十の位の一珠を1個上げましょう。',
        abacusSnapshot: makeSnapshot(10),
      },
    ],
  },
  {
    operationType: 'subtract',
    label: 'ひき算',
    steps: [
      {
        title: 'ひき算の基本',
        description: 'ひき算はたし算の逆です。引く数の分だけ珠を下げます。まず「7」を置いてみましょう。五珠を上げ、一珠を2個上げます。',
        abacusSnapshot: makeSnapshot(7),
      },
      {
        title: '7 − 3 をやってみよう',
        description: '「7」から「3」を引きます。一珠を3個下げましょう。「4」になりましたか？',
        abacusSnapshot: makeSnapshot(4),
      },
      {
        title: '7 − 5（五珠の使い方）',
        description: '「7」から「5」を引くとき、五珠を下げます。一珠2個だけが残って「2」になります。',
        abacusSnapshot: makeSnapshot(2),
      },
    ],
  },
  {
    operationType: 'multiply',
    label: 'かけ算',
    steps: [
      {
        title: 'かけ算の基本',
        description: 'かけ算は「同じ数をくり返すたし算」です。例えば「3 × 4」は「3を4回たす」のと同じです。',
      },
      {
        title: '3 × 2 をやってみよう',
        description: 'まず「3」を置きます。次にもう一度「3」を足します。合計「6」になります。',
        abacusSnapshot: makeSnapshot(6),
      },
      {
        title: '桁をまたぐかけ算',
        description: '「6 × 3 = 18」を計算してみましょう。一の位に「8」、十の位に「1」を置きます。',
        abacusSnapshot: makeSnapshot(18),
      },
    ],
  },
  {
    operationType: 'divide',
    label: 'わり算',
    steps: [
      {
        title: 'わり算の基本',
        description: 'わり算は「ある数をいくつかに分ける」計算です。「6 ÷ 2」は「6を2つに分けると1つ分はいくつ？」という意味です。',
      },
      {
        title: '6 ÷ 2 をやってみよう',
        description: 'まず「6」を置きます。2で割るので、半分の「3」に珠を直しましょう。',
        abacusSnapshot: makeSnapshot(3),
      },
      {
        title: '商と余り',
        description: '「7 ÷ 2」は答えが「3あまり1」になります。割り切れない場合は余りが出ます。そろばんでは余りも表せます。',
        abacusSnapshot: makeSnapshot(3),
      },
    ],
  },
];
