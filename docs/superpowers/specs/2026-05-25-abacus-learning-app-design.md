# そろばん学習Webアプリ 設計書

作成日：2026-05-25

---

## 1. 概要

小学生（主に3年生前後）を対象にした、ブラウザ完結型のそろばん学習Webアプリ。
Vite + React + TypeScript で構築し、外部ライブラリなし・サーバーなしで動作する。

---

## 2. アーキテクチャ

### 2.1 画面遷移

シングルページアプリ（URLは変わらない）。`App.tsx` が `AppMode` のstateを保持し、モードに応じてページコンポーネントをレンダリングする。`react-router-dom` は使用しない。

```
AppMode: 'top' | 'tutorial' | 'freePractice' | 'timerPractice'
```

### 2.2 コンポーネントツリー

```
App（AppMode state）
├── TopPage                        → モード選択画面
├── TutorialPage
│   ├── TutorialStep               → 解説テキスト・ナビゲーション
│   └── Abacus                     → animationStep指定・ユーザー操作も可
├── FreePracticePage
│   └── Abacus                     → 自由操作
└── TimerPracticePage
    ├── TimerInput                 → 時・分・秒の設定入力
    ├── Timer                      → カウントダウン表示
    └── Abacus                     → 自由操作
```

---

## 3. Abacusコンポーネント設計

### 3.1 仕様

- **桁数**：5桁固定（一・十・百・千・万）
- **珠構成**：各桁に五珠1個（上段）＋一珠4個（下段）
- **操作**：クリック・タップで珠の上げ下げを切り替える
- **値表示**：そろばん全体が示す数値をリアルタイムで画面に表示する

### 3.2 props

```typescript
interface AbacusProps {
  animationStep?: AbacusSnapshot | null  // チュートリアル用の目標状態
  onChange?: (value: number) => void     // 値変更時のコールバック（任意）
}
```

### 3.3 チュートリアルモードでの動作

`animationStep` が渡された場合：

1. 現在の珠状態から目標状態（`AbacusSnapshot`）に向けてCSSトランジションで珠が動く
2. 動いた珠をハイライト表示する（例：発光エフェクト・枠線）
3. アニメーション完了後もユーザーが珠を自由に操作できる

### 3.4 状態管理

珠の状態は `useAbacus` フックで管理する。

```typescript
// useAbacus が返す値
{
  state: AbacusState          // 全珠の状態
  value: number               // 現在の数値
  toggleHeavenBead: (columnIndex: number) => void
  toggleEarthBead: (columnIndex: number, beadIndex: number) => void
  resetAbacus: () => void
  applySnapshot: (snapshot: AbacusSnapshot) => void  // アニメーション適用
}
```

---

## 4. チュートリアルモード設計

### 4.1 コンテンツ構造

```typescript
interface TutorialStep {
  title: string                    // ステップタイトル
  description: string              // 解説テキスト
  abacusSnapshot?: AbacusSnapshot  // 目標そろばん状態（省略可）
}

interface TutorialChapter {
  operationType: OperationType     // 'add' | 'subtract' | 'multiply' | 'divide'
  label: string                    // 表示名（例：「たし算」）
  steps: TutorialStep[]
}
```

### 4.2 画面遷移フロー

```
TutorialPage
├── 演算種別選択（たし算・ひき算・かけ算・わり算）
└── ステップ表示（TutorialStep）
    ├── 解説テキスト
    ├── Abacus（animationStep付き）
    └── 「前へ」「次へ」ナビゲーション
```

### 4.3 テキスト管理

全解説テキスト・ステップ定義は `constants/tutorialContent.ts` に集約する。
コンポーネント内に日本語テキストをハードコーディングしない。

---

## 5. タイマー機能設計

### 5.1 仕様

- 入力：時・分・秒を個別に入力（最大 23:59:59）
- 動作：カウントダウン形式
- 終了時：画面上にアラート表示（`alert()` ではなくUIコンポーネントで表示）
- 操作：開始・一時停止・リセット

### 5.2 useTimer フック

```typescript
interface TimerConfig {
  hours: number
  minutes: number
  seconds: number
}

// useTimer が返す値
{
  remaining: number        // 残り秒数
  isRunning: boolean
  isFinished: boolean
  start: () => void
  pause: () => void
  reset: () => void
  setConfig: (config: TimerConfig) => void
}
```

---

## 6. タイマー練習モード設計

### 6.1 今回のスコープ

- タイマー機能（上記5の仕様通り）
- ビジュアルそろばん（自由操作）
- 問題表示・解答機能は**今回スコープ外**

### 6.2 将来拡張への備え

`ProblemView` コンポーネントのファイルと型定義（`Question` 型）だけ用意し、中身は空の状態にしておく。

```typescript
// src/types/problem.ts
interface Question {
  operand1: number
  operand2: number
  operationType: OperationType
  answer: number
}
```

---

## 7. 型定義一覧

### `src/types/mode.ts`

```typescript
type AppMode = 'top' | 'tutorial' | 'freePractice' | 'timerPractice'
```

### `src/types/abacus.ts`

```typescript
interface BeadState {
  isActive: boolean
}

interface ColumnState {
  heavenBead: BeadState
  earthBeads: [BeadState, BeadState, BeadState, BeadState]
}

type AbacusState = ColumnState[]  // 長さ5（5桁固定）

// チュートリアル用のスナップショット（珠の目標状態）
type AbacusSnapshot = AbacusState
```

### `src/types/problem.ts`

```typescript
type OperationType = 'add' | 'subtract' | 'multiply' | 'divide'

interface Question {
  operand1: number
  operand2: number
  operationType: OperationType
  answer: number
}
```

---

## 8. ユーティリティ設計

### `src/utils/abacusCalculator.ts`

```typescript
// 1桁の珠状態から数値を計算（0〜9）
function calcColumnValue(column: ColumnState): number

// そろばん全体の値を計算
function calcAbacusValue(state: AbacusState): number

// 初期状態（全珠OFF）を生成
function createInitialAbacusState(digits: number): AbacusState
```

### `src/utils/storage.ts`

```typescript
// localStorage の抽象化（将来の学習履歴機能向け）
function getStorageItem<T>(key: string): T | null
function setStorageItem<T>(key: string, value: T): void
function removeStorageItem(key: string): void
```

---

## 9. スタイリング方針

- CSS Modules（`*.module.css`）を使用
- グローバルCSSは `src/index.css` のみ（リセット・ベーススタイルのみ）
- レスポンシブ：`@media` クエリで対応。モバイルファースト
- タップターゲット：珠のタップ領域は最低44×44px確保
- アニメーション：`prefers-reduced-motion` に対応

---

## 10. 非機能要件への対応

| 要件 | 対応方針 |
|---|---|
| モバイル対応 | CSSのメディアクエリでレスポンシブ対応 |
| タッチ操作 | `onClick` で対応（PointerEventはタッチも拾う） |
| オフライン動作 | 外部リソースなし・CDNなしで完結 |
| パフォーマンス | 外部ライブラリなし・軽量実装 |
| ブラウザサポート | Chrome/Firefox/Safari/Edge（IEなし） |

---

## 11. スコープ外（今回実装しない）

- 問題の自動生成・解答入力・正誤判定
- 学習履歴・正答率の表示
- ユーザー認証
- バックエンドAPI
- 問題集コンテンツ（`Question` 型の定義のみ用意）
