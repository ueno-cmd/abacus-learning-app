# 用語・命名規則定義書

---

## 1. ドメイン用語（日本語 → 英語対応表）

| 日本語 | 英語（コード上の名称） | 説明 |
|---|---|---|
| そろばん | abacus | アプリ全体のドメイン名 |
| 珠 | bead | そろばんの1個の珠 |
| 五珠 | heavenBead | 梁（はり）の上側にある珠（1個・5の値を持つ） |
| 一珠 | earthBead | 梁の下側にある珠（4個・1の値を持つ） |
| 梁 | beam | 五珠と一珠を区切る横棒（表示上の区切り） |
| 桁 | column / digit | そろばんの1列（1桁分） |
| 上がっている（有効） | isActive / raised | 珠が梁に接触している（値に計上される）状態 |
| 下がっている（無効） | isInactive / lowered | 珠が梁から離れている（値に計上されない）状態 |
| 現在の値 | currentValue | そろばん全体が示している数値 |
| 桁の値 | columnValue | 1桁分の珠が示す数値（0〜9） |
| チュートリアル | tutorial | 解説モード |
| 自由練習 | freePractice | 自由にそろばんを操作するモード |
| タイマー練習 | timerPractice | タイマーを使った問題練習モード |
| ステップ | step | チュートリアルの1ページ分 |
| 問題 | problem / question | 出題される計算問題 |
| 演算種別 | operationType | たし算・ひき算・かけ算・わり算の区別 |
| 正誤フィードバック | feedback | 解答後に表示する正解・不正解の結果 |
| タイマー | timer | カウントダウンタイマー |

---

## 2. 型名（TypeScript）

| 型名 | ファイル | 説明 |
|---|---|---|
| `AppMode` | `types/mode.ts` | アプリのモード（`'top' \| 'tutorial' \| 'freePractice' \| 'timerPractice'`） |
| `OperationType` | `types/problem.ts` | 演算種別（`'add' \| 'subtract' \| 'multiply' \| 'divide'`） |
| `Question` | `types/problem.ts` | 問題データ（`operand1`, `operand2`, `operationType`, `answer`） |
| `BeadState` | `types/abacus.ts` | 珠1個の状態（`isActive: boolean`） |
| `ColumnState` | `types/abacus.ts` | 1桁分の珠の状態（`heavenBead: BeadState`, `earthBeads: BeadState[4]`） |
| `AbacusState` | `types/abacus.ts` | そろばん全体の状態（`columns: ColumnState[]`） |
| `TutorialStep` | `constants/tutorialContent.ts` | チュートリアルの1ステップ（`title`, `description`, `abacusSnapshot?`） |
| `TimerConfig` | `types/abacus.ts` または `hooks/useTimer.ts` | タイマー設定（`hours`, `minutes`, `seconds`） |

---

## 3. 関数名・フック名

| 名前 | ファイル | 説明 |
|---|---|---|
| `useAbacus` | `hooks/useAbacus.ts` | そろばん状態管理フック |
| `useTimer` | `hooks/useTimer.ts` | タイマーカウントダウンフック |
| `useProblem` | `hooks/useProblem.ts` | 問題生成・正誤判定フック |
| `calcColumnValue` | `utils/abacusCalculator.ts` | 1桁の珠状態から数値を計算 |
| `calcAbacusValue` | `utils/abacusCalculator.ts` | そろばん全体の値を計算 |
| `toggleHeavenBead` | `hooks/useAbacus.ts` | 五珠のON/OFFを切り替える |
| `toggleEarthBead` | `hooks/useAbacus.ts` | 一珠のON/OFFを切り替える（インデックス指定） |
| `resetAbacus` | `hooks/useAbacus.ts` | そろばん全体をリセット（全珠をOFF） |
| `generateProblem` | `utils/problemGenerator.ts` | ランダムな問題を生成する |
| `checkAnswer` | `utils/problemGenerator.ts` または `hooks/useProblem.ts` | 解答の正誤を判定する |
| `formatTime` | `hooks/useTimer.ts` | 秒数を `HH:MM:SS` 形式に変換 |
| `getStorageItem` | `utils/storage.ts` | localStorage から値を取得 |
| `setStorageItem` | `utils/storage.ts` | localStorage に値を保存 |

---

## 4. コンポーネント名

| コンポーネント名 | ファイルパス | 説明 |
|---|---|---|
| `App` | `src/App.tsx` | ルートコンポーネント |
| `TopPage` | `pages/TopPage/TopPage.tsx` | モード選択画面 |
| `TutorialPage` | `pages/TutorialPage/TutorialPage.tsx` | チュートリアル画面 |
| `TutorialStep` | `pages/TutorialPage/TutorialStep.tsx` | 1ステップ分の表示 |
| `FreePracticePage` | `pages/FreePracticePage/FreePracticePage.tsx` | 自由練習画面 |
| `TimerPracticePage` | `pages/TimerPracticePage/TimerPracticePage.tsx` | タイマー練習画面 |
| `ProblemView` | `pages/TimerPracticePage/ProblemView.tsx` | 問題表示・解答入力 |
| `Abacus` | `components/Abacus/Abacus.tsx` | そろばん全体 |
| `Column` | `components/Abacus/Column.tsx` | 1桁分の列 |
| `Bead` | `components/Abacus/Bead.tsx` | 珠1個 |
| `Timer` | `components/Timer/Timer.tsx` | タイマー表示 |
| `TimerInput` | `components/Timer/TimerInput.tsx` | タイマー設定入力 |
| `Button` | `components/common/Button.tsx` | 汎用ボタン |
| `NumericKeypad` | `components/common/NumericKeypad.tsx` | 画面上テンキー |

---

## 5. CSS Modules クラス名規則

- クラス名は **キャメルケース** を使用する（例：`.beadActive`、`.columnWrapper`）
- BEM風のネームスペースは不要（CSS Modulesがスコープを保証するため）
- 状態を表すクラスは形容詞形で書く（例：`.active`、`.disabled`、`.correct`、`.incorrect`）

---

## 6. UI用語（画面表示テキスト）

| 変数名・定数名 | 日本語テキスト | 用途 |
|---|---|---|
| `LABEL_TUTORIAL` | `チュートリアル` | モード選択ボタン |
| `LABEL_FREE_PRACTICE` | `自由練習` | モード選択ボタン |
| `LABEL_TIMER_PRACTICE` | `タイマー練習` | モード選択ボタン |
| `LABEL_NEXT` | `次へ` | チュートリアル送りボタン |
| `LABEL_PREV` | `前へ` | チュートリアル戻るボタン |
| `LABEL_CORRECT` | `正解！` | 正誤フィードバック |
| `LABEL_INCORRECT` | `不正解` | 正誤フィードバック |
| `LABEL_TIME_UP` | `時間切れ！` | タイマー終了アラート |
| `LABEL_BACK_TO_TOP` | `トップへ戻る` | 各モードからの戻りボタン |
