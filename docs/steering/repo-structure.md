# リポジトリ構成

---

## ディレクトリ構成

```
abacus-learning-app/
├── public/                         # 静的アセット（favicon等）
├── src/
│   ├── main.tsx                    # エントリーポイント
│   ├── App.tsx                     # ルートコンポーネント・モード切り替え
│   ├── App.module.css              # App コンポーネントのスタイル
│   │
│   ├── types/                      # 型定義（ドメイン全体で共有）
│   │   ├── abacus.ts               # そろばん関連の型（BeadState, AbacusValue等）
│   │   ├── problem.ts              # 問題データの型（Question型・将来拡張用）
│   │   └── mode.ts                 # アプリモードの型（AppMode等）
│   │
│   ├── components/                 # 再利用可能なUIコンポーネント
│   │   ├── Abacus/                 # ビジュアルそろばん
│   │   │   ├── Abacus.tsx          # そろばん全体のコンポーネント
│   │   │   ├── Abacus.module.css
│   │   │   ├── Column.tsx          # 1桁分（五珠＋一珠の列）
│   │   │   ├── Column.module.css
│   │   │   ├── Bead.tsx            # 珠1個のコンポーネント
│   │   │   └── Bead.module.css
│   │   │
│   │   ├── Timer/                  # タイマーコンポーネント
│   │   │   ├── Timer.tsx           # タイマー表示・制御
│   │   │   ├── Timer.module.css
│   │   │   ├── TimerInput.tsx      # 時・分・秒の入力フォーム
│   │   │   └── TimerInput.module.css
│   │   │
│   │   └── common/                 # 汎用UIパーツ
│   │       ├── Button.tsx
│   │       ├── Button.module.css
│   │       ├── NumericKeypad.tsx   # 画面上テンキー
│   │       └── NumericKeypad.module.css
│   │
│   ├── pages/                      # モードごとの画面（ページレベルコンポーネント）
│   │   ├── TopPage/
│   │   │   ├── TopPage.tsx         # モード選択画面
│   │   │   └── TopPage.module.css
│   │   │
│   │   ├── TutorialPage/
│   │   │   ├── TutorialPage.tsx    # チュートリアルモードのルート
│   │   │   ├── TutorialPage.module.css
│   │   │   ├── TutorialStep.tsx    # 1ステップ分の表示
│   │   │   └── TutorialStep.module.css
│   │   │
│   │   ├── FreePracticePage/
│   │   │   ├── FreePracticePage.tsx  # 自由練習モード
│   │   │   └── FreePracticePage.module.css
│   │   │
│   │   └── TimerPracticePage/
│   │       ├── TimerPracticePage.tsx # タイマー練習モードのルート
│   │       ├── TimerPracticePage.module.css
│   │       ├── ProblemView.tsx       # 問題表示・解答入力
│   │       └── ProblemView.module.css
│   │
│   ├── hooks/                      # カスタムフック
│   │   ├── useAbacus.ts            # そろばんの状態管理ロジック
│   │   ├── useTimer.ts             # タイマーのカウントダウンロジック
│   │   └── useProblem.ts           # 問題生成・正誤判定ロジック
│   │
│   ├── utils/                      # ユーティリティ関数
│   │   ├── abacusCalculator.ts     # そろばんの値計算ロジック
│   │   ├── problemGenerator.ts     # 問題ランダム生成
│   │   └── storage.ts              # localStorage 抽象化ユーティリティ
│   │
│   └── constants/                  # 定数・テキスト定義
│       ├── tutorialContent.ts      # チュートリアルの解説テキスト・ステップ定義
│       └── appConfig.ts            # アプリ全体の設定値
│
├── docs/
│   ├── idea/
│   │   └── initial-requirements.md
│   ├── steering/                   # AIが自動生成するステアリングファイル
│   │   ├── requirements.md
│   │   ├── repo-structure.md
│   │   ├── glossary.md
│   │   └── dev-guidelines.md
│   ├── superpowers/
│   │   ├── specs/                  # 設計書
│   │   ├── plans/                  # 実装計画
│   │   └── implementations/        # 実装サマリー
│   └── reviews/                    # コードレビュー記録
│
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── package.json
└── CLAUDE.md
```

---

## 各ファイル・ディレクトリの責務

### `src/types/`

| ファイル | 責務 |
|---|---|
| `abacus.ts` | そろばんの珠状態・桁値など、ドメインモデルの型定義 |
| `problem.ts` | 問題データ構造（`Question` 型）の定義。将来の問題集機能に備える |
| `mode.ts` | アプリの画面モード（`AppMode` 型）の定義 |

### `src/components/`

| コンポーネント | 責務 |
|---|---|
| `Abacus/` | そろばん全体・列・珠の描画とインタラクション |
| `Timer/` | タイマーの表示・入力UI（ロジックは `useTimer` フックに委譲） |
| `common/` | モード横断で使う汎用UIパーツ |

### `src/pages/`

| ページ | 責務 |
|---|---|
| `TopPage/` | モード選択UI |
| `TutorialPage/` | チュートリアル解説の表示・ステップ遷移 |
| `FreePracticePage/` | そろばん自由操作 |
| `TimerPracticePage/` | タイマー設定・問題出題・解答受付・正誤表示 |

### `src/hooks/`

| フック | 責務 |
|---|---|
| `useAbacus` | そろばんの珠状態（上げ下げ）と値計算を管理 |
| `useTimer` | カウントダウンのタイマーロジック（開始・停止・リセット） |
| `useProblem` | 問題のランダム生成・解答受付・正誤判定 |

### `src/utils/`

| ユーティリティ | 責務 |
|---|---|
| `abacusCalculator.ts` | 珠の状態から数値を計算するピュアな関数群 |
| `problemGenerator.ts` | 四則演算の問題をランダム生成するピュアな関数群 |
| `storage.ts` | `localStorage` のラッパー（将来の履歴機能向け）。今はスタブでよい |

### `src/constants/`

| 定数ファイル | 責務 |
|---|---|
| `tutorialContent.ts` | チュートリアルの全テキスト・ステップ情報を一元管理（多言語対応余地） |
| `appConfig.ts` | タイマー最大値・桁数上限など、アプリ全体の設定値 |
