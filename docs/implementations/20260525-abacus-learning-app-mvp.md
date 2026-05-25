# 実装サマリー：そろばん学習Webアプリ MVP

実装日：2026-05-25
担当：Claude（サブエージェント駆動開発）

---

## 概要

小学生（主に3年生前後）を対象にした、ブラウザ完結型のそろばん学習Webアプリを新規構築した。
Vite + React + TypeScript で実装し、外部ライブラリ・バックエンドなしでオフライン動作する。

---

## 実装内容

### 機能

| 機能 | 実装状況 |
|---|---|
| ビジュアルそろばん（5桁・クリック/タップ操作） | ✅ 完了 |
| 現在値のリアルタイム表示 | ✅ 完了 |
| チュートリアルモード（4演算・14ステップ） | ✅ 完了 |
| 珠のアニメーション＋ハイライト表示 | ✅ 完了 |
| 自由練習モード | ✅ 完了 |
| タイマー練習モード（最大24時間カウントダウン） | ✅ 完了 |
| タイマー終了アラート（UIコンポーネント） | ✅ 完了 |
| モバイル・タッチ対応（レスポンシブ） | ✅ 完了 |
| `prefers-reduced-motion` 対応 | ✅ 完了 |

### スコープ外（設計余地のみ）

| 項目 | 対応 |
|---|---|
| 問題自動生成・解答入力 | `Question` 型定義のみ用意 |
| 学習履歴 | `storage.ts` 抽象化のみ用意 |

---

## 技術スタック

| 項目 | 採用 |
|---|---|
| ビルドツール | Vite |
| フレームワーク | React 19 |
| 言語 | TypeScript（strict: true） |
| スタイリング | CSS Modules |
| テスト | Vitest + @testing-library/react |
| 外部ライブラリ | なし（CDN含む） |

---

## ファイル構成（主要ファイル）

```
src/
├── App.tsx                          # ルート（AppMode state で4ページ切り替え）
├── types/
│   ├── mode.ts                      # AppMode 型
│   ├── abacus.ts                    # AbacusState / ColumnState / BeadState / TimerConfig
│   └── problem.ts                   # Question 型（将来拡張用）
├── constants/
│   ├── appConfig.ts                 # ABACUS_DIGITS, TIMER_MAX_SECONDS 等
│   └── tutorialContent.ts           # チュートリアルコンテンツ（4演算・14ステップ）
├── utils/
│   ├── abacusCalculator.ts          # 珠状態→数値計算（純粋関数）
│   └── storage.ts                   # localStorage 抽象化（将来の履歴機能向け）
├── hooks/
│   ├── useAbacus.ts                 # 珠状態管理（toggle/reset/applySnapshot）
│   └── useTimer.ts                  # カウントダウンタイマー
├── components/
│   ├── Abacus/                      # Bead / Column / Abacus（animationStep対応）
│   ├── Timer/                       # TimerInput / Timer
│   └── common/                      # Button
└── pages/
    ├── TopPage/                     # モード選択画面
    ├── TutorialPage/                # 演算選択 → ステップ表示の2段階遷移
    ├── FreePracticePage/            # そろばん自由操作
    └── TimerPracticePage/           # タイマー＋そろばん
```

---

## テスト結果

```
Test Files: 3 passed
Tests:      27 passed
```

| テストファイル | テスト数 | 内容 |
|---|---|---|
| `utils/abacusCalculator.test.ts` | 11 | 珠値計算・初期化 |
| `hooks/useAbacus.test.ts` | 7 | フック操作・スナップショット適用 |
| `hooks/useTimer.test.ts` | 9 | タイマーカウントダウン・終了判定 |

---

## コミット履歴

```
47ebf8c feat: App.tsx を組み立て、全モードを統合
0f7e1bf feat: TutorialPage（チュートリアル）を追加
7cf8162 feat: チュートリアルコンテンツ定義を追加
9d22f75 feat: TimerPracticePage（タイマー練習）を追加
8a16bc8 feat: FreePracticePage（自由練習）を追加
9a1c203 feat: TopPage（モード選択画面）を追加
6e7083c feat: Timer・TimerInput コンポーネントを追加
c20b69b feat: Abacus コンポーネントを追加（珠・列・そろばん全体）
3bfc180 feat: Button コンポーネントを追加
90ce2f4 feat: useTimer フックを追加
4d8aaa6 feat: useAbacus フックを追加
e868fcd feat: ユーティリティ関数・定数・テストを追加
ba7f310 feat: ドメイン型定義を追加（AbacusState, AppMode, Question）
15f525a feat: Viteプロジェクトの初期セットアップ
```

---

## 設計上の決定事項

### AppMode によるページ切り替え
`react-router-dom` を使わず、`App.tsx` の `useState<AppMode>` による条件分岐でページを切り替える。URLは変化しない。要件定義通り（スコープ外）。

### Abacus コンポーネントの animationStep
チュートリアル用の珠制御を `animationStep?: AbacusSnapshot | null` props で実現。`useEffect` で変化を検知し `applySnapshot` を呼び出す。ユーザーは常に珠を操作可能（チュートリアル中も触れる）。

### ハイライト判定
`Column` コンポーネントが `targetSnapshot`（目標状態）と `columnState`（現在状態）を比較し、差分がある珠を `isHighlighted=true` にして `Bead` に渡す。CSSアニメーション（pulse）でハイライト表示する。

### tutorialContent.ts の makeSnapshot
数値から `AbacusSnapshot` を生成するヘルパー関数をモジュール内プライベートで用意。チュートリアルコンテンツの記述をシンプルに保つ。

---

## 起動方法

```bash
# 開発サーバー
npm run dev

# テスト
npm test

# プロダクションビルド
npm run build
```
