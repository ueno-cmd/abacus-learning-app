# レビュー指摘対応 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** MVPレビュー（B+評価）で指摘された10項目の問題をすべて修正し、そろばんの物理的正確性・アクセシビリティ・PWA対応・タイマー安定性を改善する。

**Architecture:** 既存のコード構造・フックのインターフェースを維持しながら各修正を独立したタスクとして実施する。`useTimer` は `useReducer` に移行して状態更新の競合を排除し、`Date.now()` ベースで精度を向上させる。PWA は外部ライブラリ不使用で手動実装する。

**Tech Stack:** React 19 + TypeScript + Vite + CSS Modules + Vitest + @testing-library/react

---

## ファイル一覧

| 操作 | ファイル |
|---|---|
| 修正 | `src/components/common/Button.tsx` |
| 修正 | `src/utils/storage.ts` |
| 修正 | `src/index.css` |
| 修正 | `src/components/Abacus/Column.module.css` |
| 修正 | `src/hooks/useAbacus.ts` |
| 修正 | `src/components/Abacus/Abacus.tsx` |
| 修正 | `src/components/Abacus/Bead.tsx` |
| 修正 | `src/components/Abacus/Column.tsx` |
| 修正 | `src/hooks/useTimer.ts` |
| 修正 | `index.html` |
| 新規 | `public/manifest.json` |
| 新規 | `public/sw.js` |
| 新規 | `src/components/Abacus/Bead.test.tsx` |
| 新規 | `src/components/Abacus/Column.test.tsx` |
| 新規 | `src/components/Abacus/Abacus.test.tsx` |
| 新規 | `src/components/common/Button.test.tsx` |

---

## Task 1: Button に `type="button"` を追加する

**Files:**
- Modify: `src/components/common/Button.tsx`

- [ ] **Step 1: テストを実行して現在の状態を確認する**

```bash
npm test
```

Expected: 27件のテストが全てPASS

- [ ] **Step 2: Button.tsx を修正する**

`src/components/common/Button.tsx` の `<button>` タグを以下に変更する：

```tsx
import styles from './Button.module.css';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  fullWidth?: boolean;
}

export function Button({
  onClick,
  children,
  variant = 'primary',
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  return (
    <button
      type="button"
      className={[
        styles.button,
        styles[variant],
        fullWidth ? styles.fullWidth : '',
      ].join(' ')}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 3: テストを実行して既存テストが全てPASSすることを確認する**

```bash
npm test
```

Expected: 27件全てPASS

- [ ] **Step 4: コミットする**

```bash
git add src/components/common/Button.tsx
git commit -m "fix: Button に type=\"button\" を明示して意図しないフォーム送信を防止"
```

---

## Task 2: storage.ts にコメントを追記する

**Files:**
- Modify: `src/utils/storage.ts`

- [ ] **Step 1: storage.ts の先頭にコメントを追加する**

`src/utils/storage.ts` をファイル全体として以下に差し替える：

```typescript
// 将来の学習履歴機能で使用予定。コンポーネント内で直接 localStorage を操作しないこと
export function getStorageItem<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : null;
  } catch {
    return null;
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ストレージが使用できない場合は無視する
  }
}

export function removeStorageItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ストレージが使用できない場合は無視する
  }
}
```

- [ ] **Step 2: コミットする**

```bash
git add src/utils/storage.ts
git commit -m "docs: storage.ts に将来使用予定のコメントを追記"
```

---

## Task 3: CSS変数でサイズを共通化する

**Files:**
- Modify: `src/index.css`
- Modify: `src/components/Abacus/Abacus.module.css`
- Modify: `src/components/Abacus/Column.module.css`

- [ ] **Step 1: index.css に CSS変数を追加する**

`src/index.css` の末尾に追加する（既存の内容はそのまま）：

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
}

body {
  font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif;
  background-color: #fafaf7;
  color: #1a1a1a;
  min-height: 100vh;
}

button {
  cursor: pointer;
  border: none;
  background: none;
  font-family: inherit;
}

input {
  font-family: inherit;
}

:root {
  --bead-width: 56px;
  --bead-width-sm: 48px;
  --column-gap: 4px;
}
```

- [ ] **Step 2: Abacus.module.css の digitLabel を変数で管理する**

`src/components/Abacus/Abacus.module.css` の `.digitLabel` を修正する：

```css
.digitLabel {
  width: var(--bead-width);
  text-align: center;
  font-size: 0.75rem;
  color: #666;
}
```

また `@media (max-width: 480px)` ブロック内の `.digitLabel` も修正する：

```css
@media (max-width: 480px) {
  .frame {
    padding: 8px 4px;
  }

  .digitLabel {
    width: var(--bead-width-sm);
    font-size: 0.65rem;
  }
}
```

- [ ] **Step 3: テストを実行して既存テストが全てPASSすることを確認する**

```bash
npm test
```

Expected: 27件全てPASS

- [ ] **Step 4: コミットする**

```bash
git add src/index.css src/components/Abacus/Abacus.module.css
git commit -m "refactor: CSS変数でそろばん珠幅を共通管理する"
```

---

## Task 4: 地珠の連動トグルロジックを修正する

**Files:**
- Modify: `src/hooks/useAbacus.ts`
- Test: `src/hooks/useAbacus.test.ts`

**背景知識：**
実際のそろばんでは地珠（一珠）は梁（beam）に近い珠から順に押し上げられる。
- `earthBeads[0]` = 梁に最も近い珠（これが上がっていると値+1）
- `earthBeads[3]` = 梁から最も遠い珠

クリックルール：
- 珠が **inactive（下がっている）** → index 0〜クリック位置をすべてON
- 珠が **active（上がっている）** → index クリック位置〜3 をすべてOFF（クリック位置自身もOFF）

例：`earthBeads = [ON, ON, ON, OFF]`（値3）の状態で index 1（2番目）をクリック
→ active なので index 1〜3 をOFF → `[ON, OFF, OFF, OFF]`（値1）

- [ ] **Step 1: 既存テストに連動ロジックのテストケースを追記する**

`src/hooks/useAbacus.test.ts` に以下のテストケースを追加する（既存のdescribeブロック内に追加）：

```typescript
  it('toggleEarthBead で index 2 をONにすると index 0〜2 が全てONになる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleEarthBead(0, 2);
    });
    // index 0,1,2 がON → 値3
    expect(result.current.value).toBe(3);
    const col = result.current.state[0];
    expect(col.earthBeads[0].isActive).toBe(true);
    expect(col.earthBeads[1].isActive).toBe(true);
    expect(col.earthBeads[2].isActive).toBe(true);
    expect(col.earthBeads[3].isActive).toBe(false);
  });

  it('toggleEarthBead でON状態の index 1 をクリックすると index 1〜3 がOFFになる', () => {
    const { result } = renderHook(() => useAbacus());
    // まず index 2 まで上げて値3にする
    act(() => {
      result.current.toggleEarthBead(0, 2);
    });
    // index 1 をクリック（active → OFF方向）
    act(() => {
      result.current.toggleEarthBead(0, 1);
    });
    // index 0 のみON → 値1
    expect(result.current.value).toBe(1);
    const col = result.current.state[0];
    expect(col.earthBeads[0].isActive).toBe(true);
    expect(col.earthBeads[1].isActive).toBe(false);
    expect(col.earthBeads[2].isActive).toBe(false);
    expect(col.earthBeads[3].isActive).toBe(false);
  });

  it('toggleEarthBead で index 0 をONにすると値が1になる（既存テストと連動ロジックの整合）', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleEarthBead(0, 0);
    });
    expect(result.current.value).toBe(1);
    expect(result.current.state[0].earthBeads[0].isActive).toBe(true);
    expect(result.current.state[0].earthBeads[1].isActive).toBe(false);
  });
```

- [ ] **Step 2: テストを実行して新テストがFAILすることを確認する**

```bash
npm test -- src/hooks/useAbacus.test.ts
```

Expected: 新しく追加した2件がFAIL（既存テストはPASS）

- [ ] **Step 3: useAbacus.ts の toggleEarthBead を修正する**

`src/hooks/useAbacus.ts` の `toggleEarthBead` を以下に置き換える：

```typescript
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
```

- [ ] **Step 4: テストを実行して全テストがPASSすることを確認する**

```bash
npm test
```

Expected: 30件全てPASS（既存27件 + 新規3件）

- [ ] **Step 5: コミットする**

```bash
git add src/hooks/useAbacus.ts src/hooks/useAbacus.test.ts
git commit -m "fix: 地珠の連動トグルロジックを実装して物理的に不正な珠状態を防止する"
```

---

## Task 5: チュートリアルのステップ切り替えリセットとonChange無限ループ対策

**Files:**
- Modify: `src/components/Abacus/Abacus.tsx`

- [ ] **Step 1: Abacus.tsx を修正する**

`src/components/Abacus/Abacus.tsx` を以下に置き換える：

```tsx
import { useEffect, useRef } from 'react';
import type { AbacusSnapshot } from '../../types/abacus';
import { useAbacus } from '../../hooks/useAbacus';
import { Column } from './Column';
import styles from './Abacus.module.css';

interface AbacusProps {
  animationStep?: AbacusSnapshot | null;
  onChange?: (value: number) => void;
}

export function Abacus({ animationStep = null, onChange }: AbacusProps) {
  const { state, value, toggleHeavenBead, toggleEarthBead, resetAbacus, applySnapshot } =
    useAbacus();

  // animationStep が null/undefined のときはリセットする
  useEffect(() => {
    if (animationStep) {
      applySnapshot(animationStep);
    } else {
      resetAbacus();
    }
  }, [animationStep, applySnapshot, resetAbacus]);

  // onChange を ref に退避して依存配列から除外し、無限ループを防止する
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });
  useEffect(() => {
    onChangeRef.current?.(value);
  }, [value]);

  const digitLabels = ['一', '十', '百', '千', '万'];

  return (
    <div className={styles.wrapper}>
      <div className={styles.frame}>
        {state.map((columnState, columnIndex) => (
          <Column
            key={columnIndex}
            columnState={columnState}
            columnIndex={columnIndex}
            targetSnapshot={animationStep}
            onToggleHeavenBead={toggleHeavenBead}
            onToggleEarthBead={toggleEarthBead}
          />
        )).reverse()}
      </div>

      <div className={styles.digitLabels}>
        {[...digitLabels].reverse().map((label, i) => (
          <span key={i} className={styles.digitLabel}>{label}</span>
        ))}
      </div>

      <div className={styles.valueDisplay}>
        <span className={styles.valueLabel}>現在の値：</span>
        <span className={styles.value}>{value.toLocaleString()}</span>
      </div>

      <div className={styles.resetArea}>
        <button className={styles.resetButton} onClick={resetAbacus}>
          リセット
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: テストを実行して全テストがPASSすることを確認する**

```bash
npm test
```

Expected: 全テストPASS

- [ ] **Step 3: コミットする**

```bash
git add src/components/Abacus/Abacus.tsx
git commit -m "fix: チュートリアルのステップ切り替え時にそろばんをリセットし、onChange の無限ループを防止する"
```

---

## Task 6: Bead のキーボード操作対応とアクセシビリティ改善

**Files:**
- Modify: `src/components/Abacus/Bead.tsx`
- Modify: `src/components/Abacus/Column.tsx`

- [ ] **Step 1: Bead.tsx を修正する**

`src/components/Abacus/Bead.tsx` を以下に置き換える：

```tsx
import type { KeyboardEvent } from 'react';
import styles from './Bead.module.css';

interface BeadProps {
  isActive: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  type: 'heaven' | 'earth';
  label: string;
}

export function Bead({ isActive, isHighlighted, onClick, type, label }: BeadProps) {
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  }

  return (
    <div
      className={[
        styles.bead,
        styles[type],
        isActive ? styles.active : styles.inactive,
        isHighlighted ? styles.highlighted : '',
      ].join(' ')}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role="button"
      aria-pressed={isActive}
      aria-label={label}
      tabIndex={0}
    />
  );
}
```

- [ ] **Step 2: Column.tsx を修正して label を生成・渡す**

`src/components/Abacus/Column.tsx` を以下に置き換える：

```tsx
import type { ColumnState, AbacusSnapshot } from '../../types/abacus';
import { Bead } from './Bead';
import styles from './Column.module.css';

interface ColumnProps {
  columnState: ColumnState;
  columnIndex: number;
  targetSnapshot: AbacusSnapshot | null;
  onToggleHeavenBead: (columnIndex: number) => void;
  onToggleEarthBead: (columnIndex: number, beadIndex: number) => void;
}

// 桁名称（index 0 = 一の位）
const DIGIT_NAMES = ['一', '十', '百', '千', '万'] as const;

export function Column({
  columnState,
  columnIndex,
  targetSnapshot,
  onToggleHeavenBead,
  onToggleEarthBead,
}: ColumnProps) {
  const targetColumn = targetSnapshot?.[columnIndex] ?? null;
  const digitName = DIGIT_NAMES[columnIndex] ?? `${columnIndex + 1}`;

  const isHeavenHighlighted =
    targetColumn !== null &&
    targetColumn.heavenBead.isActive !== columnState.heavenBead.isActive;

  return (
    <div className={styles.column}>
      <div className={styles.heavenArea}>
        <Bead
          type="heaven"
          isActive={columnState.heavenBead.isActive}
          isHighlighted={isHeavenHighlighted}
          onClick={() => onToggleHeavenBead(columnIndex)}
          label={`${digitName}の位 天珠`}
        />
      </div>

      <div className={styles.beam} />

      <div className={styles.earthArea}>
        {columnState.earthBeads.map((bead, beadIndex) => {
          const isEarthHighlighted =
            targetColumn !== null &&
            targetColumn.earthBeads[beadIndex].isActive !== bead.isActive;
          return (
            <Bead
              key={beadIndex}
              type="earth"
              isActive={bead.isActive}
              isHighlighted={isEarthHighlighted}
              onClick={() => onToggleEarthBead(columnIndex, beadIndex)}
              label={`${digitName}の位 地珠${beadIndex + 1}番目`}
            />
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: テストを実行して全テストがPASSすることを確認する**

```bash
npm test
```

Expected: 全テストPASS

- [ ] **Step 4: コミットする**

```bash
git add src/components/Abacus/Bead.tsx src/components/Abacus/Column.tsx
git commit -m "feat: Bead にキーボード操作・tabIndex・aria-label を追加してアクセシビリティを改善する"
```

---

## Task 7: useTimer を useReducer に移行してタイマー精度を改善する

**Files:**
- Modify: `src/hooks/useTimer.ts`

**設計：**
- `startedAt: number | null` と `total: number` を状態に持ち、`Date.now()` ベースで残り時間を計算する
- `setInterval` のコールバックは `dispatch({ type: 'TICK' })` のみ
- フックの返り値インターフェース（`config`, `setConfig`, `remaining`, `isRunning`, `isFinished`, `start`, `pause`, `reset`）は変更しない

- [ ] **Step 1: 既存テストが通ることを確認してから修正する**

```bash
npm test -- src/hooks/useTimer.test.ts
```

Expected: 全件PASS（修正前の確認）

- [ ] **Step 2: useTimer.ts を useReducer ベースに書き直す**

`src/hooks/useTimer.ts` を以下に置き換える：

```typescript
import { useReducer, useEffect, useCallback, useRef } from 'react';
import type { TimerConfig } from '../types/abacus';
import { TIMER_MAX_SECONDS } from '../constants/appConfig';

// TimerConfig（時・分・秒）を合計秒数に変換する。最大値でクランプする
export function configToSeconds(config: TimerConfig): number {
  return Math.min(
    config.hours * 3600 + config.minutes * 60 + config.seconds,
    TIMER_MAX_SECONDS
  );
}

// 合計秒数を "HH:MM:SS" 形式の文字列に変換する
export function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

type TimerState = {
  config: TimerConfig;
  remaining: number;
  isRunning: boolean;
  isFinished: boolean;
  total: number;
  startedAt: number | null;
};

type TimerAction =
  | { type: 'START'; total: number; startedAt: number }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'TICK'; now: number }
  | { type: 'SET_CONFIG'; config: TimerConfig };

const initialState: TimerState = {
  config: { hours: 0, minutes: 0, seconds: 0 },
  remaining: 0,
  isRunning: false,
  isFinished: false,
  total: 0,
  startedAt: null,
};

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'START': {
      // remaining が残っている場合はそこから再開、0なら新規開始
      const remaining = state.remaining > 0 ? state.remaining : action.total;
      return {
        ...state,
        remaining,
        total: action.total,
        isRunning: true,
        isFinished: false,
        // 再開の場合は「今から remaining 秒後が終了」になるよう startedAt を調整
        startedAt: action.startedAt - (action.total - remaining) * 1000,
      };
    }
    case 'PAUSE':
      return { ...state, isRunning: false };
    case 'RESET':
      return { ...initialState, config: state.config };
    case 'TICK': {
      if (!state.isRunning || state.startedAt === null) return state;
      const elapsed = Math.floor((action.now - state.startedAt) / 1000);
      const remaining = Math.max(state.total - elapsed, 0);
      if (remaining === 0) {
        return { ...state, remaining: 0, isRunning: false, isFinished: true };
      }
      return { ...state, remaining };
    }
    case 'SET_CONFIG':
      return { ...state, config: action.config };
    default:
      return state;
  }
}

// タイマーの状態と操作を提供するカスタムフック
export function useTimer() {
  const [state, dispatch] = useReducer(timerReducer, initialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // isRunning が true の間、1秒ごとに TICK を送る
  useEffect(() => {
    if (!state.isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      dispatch({ type: 'TICK', now: Date.now() });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isRunning]);

  // タイマーを開始する。remaining が 0 の場合は config から初期値をセットする
  const start = useCallback(() => {
    const total = configToSeconds(state.config);
    if (total === 0 && state.remaining === 0) return;
    dispatch({ type: 'START', total, startedAt: Date.now() });
  }, [state.config, state.remaining]);

  // タイマーを一時停止する
  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
  }, []);

  // タイマーを初期状態にリセットする
  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const setConfig = useCallback((config: TimerConfig) => {
    dispatch({ type: 'SET_CONFIG', config });
  }, []);

  return {
    config: state.config,
    setConfig,
    remaining: state.remaining,
    isRunning: state.isRunning,
    isFinished: state.isFinished,
    start,
    pause,
    reset,
  };
}
```

- [ ] **Step 3: テストを実行して全テストがPASSすることを確認する**

```bash
npm test
```

Expected: 全テストPASS

> **注意：** `useTimer.test.ts` は `vi.useFakeTimers()` を使っている。`Date.now()` も fake になるため、`vi.advanceTimersByTime(2000)` で時計を進めれば `TICK` の計算が正しく動く。

- [ ] **Step 4: コミットする**

```bash
git add src/hooks/useTimer.ts
git commit -m "fix: useTimer を useReducer に移行して競合状態を解消し、Date.now() ベースでタイマー精度を改善する"
```

---

## Task 8: PWA / Service Worker を手動実装する

**Files:**
- Create: `public/manifest.json`
- Create: `public/sw.js`
- Modify: `index.html`

- [ ] **Step 1: manifest.json を作成する**

`public/manifest.json` を新規作成：

```json
{
  "name": "そろばん学習アプリ",
  "short_name": "そろばん",
  "description": "小学生向けそろばん学習Webアプリ。チュートリアル・自由練習・タイマー練習の3モード対応。",
  "display": "standalone",
  "start_url": "/",
  "background_color": "#fafaf7",
  "theme_color": "#c8922a",
  "lang": "ja",
  "icons": [
    {
      "src": "/favicon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any maskable"
    }
  ]
}
```

- [ ] **Step 2: sw.js を作成する**

`public/sw.js` を新規作成：

```javascript
const CACHE_NAME = 'abacus-app-v1';

// キャッシュするリソース（ビルド後のファイル名は動的だが、ルートとアセットディレクトリをまとめてキャッシュ）
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
];

// インストール時：基本リソースを事前キャッシュする
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  // 新しいSWをすぐに有効化する
  self.skipWaiting();
});

// アクティベート時：古いキャッシュを削除する
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// フェッチ時：Cache First戦略（キャッシュ優先、なければネットワーク）
self.addEventListener('fetch', (event) => {
  // GETリクエスト以外はスキップ
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // 正常なレスポンスのみキャッシュする
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const toCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, toCache));
        return response;
      });
    })
  );
});
```

- [ ] **Step 3: index.html に manifest リンクと SW 登録スクリプトを追加する**

`index.html` を以下に置き換える：

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.json" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#c8922a" />
    <title>そろばん学習アプリ</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('/sw.js');
        });
      }
    </script>
  </body>
</html>
```

- [ ] **Step 4: テストを実行して全テストがPASSすることを確認する**

```bash
npm test
```

Expected: 全テストPASS

- [ ] **Step 5: コミットする**

```bash
git add public/manifest.json public/sw.js index.html
git commit -m "feat: PWA対応（manifest.json・Service Worker）を手動実装してオフライン動作を有効化する"
```

---

## Task 9: コンポーネントテストを追加する

**Files:**
- Create: `src/components/common/Button.test.tsx`
- Create: `src/components/Abacus/Bead.test.tsx`
- Create: `src/components/Abacus/Column.test.tsx`
- Create: `src/components/Abacus/Abacus.test.tsx`

**前提：** vitest の `globals: true` 設定により `describe`, `it`, `expect` はimport不要。`@testing-library/react` と `@testing-library/jest-dom` は既にインストール済み。

- [ ] **Step 1: Button.test.tsx を作成する**

`src/components/common/Button.test.tsx` を新規作成：

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Button } from './Button';

describe('Button', () => {
  it('クリックで onClick が呼ばれる', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>テスト</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('disabled のときクリックしても onClick が呼ばれない', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} disabled>テスト</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('type="button" が設定される', () => {
    render(<Button onClick={() => {}}>テスト</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('children が表示される', () => {
    render(<Button onClick={() => {}}>ボタンテキスト</Button>);
    expect(screen.getByText('ボタンテキスト')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Bead.test.tsx を作成する**

`src/components/Abacus/Bead.test.tsx` を新規作成：

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Bead } from './Bead';

const defaultProps = {
  isActive: false,
  isHighlighted: false,
  onClick: vi.fn(),
  type: 'earth' as const,
  label: '一の位 地珠1番目',
};

describe('Bead', () => {
  beforeEach(() => {
    defaultProps.onClick = vi.fn();
  });

  it('クリックで onClick が呼ばれる', () => {
    render(<Bead {...defaultProps} />);
    fireEvent.click(screen.getByRole('button'));
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
  });

  it('Enter キーで onClick が呼ばれる', () => {
    render(<Bead {...defaultProps} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
  });

  it('Space キーで onClick が呼ばれる', () => {
    render(<Bead {...defaultProps} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
  });

  it('aria-label が正しく設定される', () => {
    render(<Bead {...defaultProps} label="万の位 天珠" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', '万の位 天珠');
  });

  it('isActive=true のとき aria-pressed が true になる', () => {
    render(<Bead {...defaultProps} isActive={true} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('isActive=false のとき aria-pressed が false になる', () => {
    render(<Bead {...defaultProps} isActive={false} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('tabIndex={0} が設定される', () => {
    render(<Bead {...defaultProps} />);
    expect(screen.getByRole('button')).toHaveAttribute('tabindex', '0');
  });
});
```

- [ ] **Step 3: Column.test.tsx を作成する**

`src/components/Abacus/Column.test.tsx` を新規作成：

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Column } from './Column';
import type { ColumnState } from '../../types/abacus';

function makeColumnState(overrides?: Partial<ColumnState>): ColumnState {
  return {
    heavenBead: { isActive: false },
    earthBeads: [
      { isActive: false },
      { isActive: false },
      { isActive: false },
      { isActive: false },
    ],
    ...overrides,
  };
}

describe('Column', () => {
  it('天珠をクリックすると onToggleHeavenBead が呼ばれる', () => {
    const handleHeavenToggle = vi.fn();
    render(
      <Column
        columnState={makeColumnState()}
        columnIndex={0}
        targetSnapshot={null}
        onToggleHeavenBead={handleHeavenToggle}
        onToggleEarthBead={vi.fn()}
      />
    );
    fireEvent.click(screen.getByLabelText('一の位 天珠'));
    expect(handleHeavenToggle).toHaveBeenCalledWith(0);
  });

  it('地珠1番目をクリックすると onToggleEarthBead が (0, 0) で呼ばれる', () => {
    const handleEarthToggle = vi.fn();
    render(
      <Column
        columnState={makeColumnState()}
        columnIndex={0}
        targetSnapshot={null}
        onToggleHeavenBead={vi.fn()}
        onToggleEarthBead={handleEarthToggle}
      />
    );
    fireEvent.click(screen.getByLabelText('一の位 地珠1番目'));
    expect(handleEarthToggle).toHaveBeenCalledWith(0, 0);
  });

  it('十の位のラベルが正しく生成される', () => {
    render(
      <Column
        columnState={makeColumnState()}
        columnIndex={1}
        targetSnapshot={null}
        onToggleHeavenBead={vi.fn()}
        onToggleEarthBead={vi.fn()}
      />
    );
    expect(screen.getByLabelText('十の位 天珠')).toBeInTheDocument();
    expect(screen.getByLabelText('十の位 地珠1番目')).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Abacus.test.tsx を作成する**

`src/components/Abacus/Abacus.test.tsx` を新規作成：

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Abacus } from './Abacus';
import { createInitialAbacusState } from '../../utils/abacusCalculator';

describe('Abacus', () => {
  it('初期状態で値が 0 と表示される', () => {
    render(<Abacus />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('animationStep を渡すとスナップショットが適用される', () => {
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true; // 一の位の五珠ON → 値5
    render(<Abacus animationStep={snapshot} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('animationStep が null のとき値が 0 にリセットされる', () => {
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true;
    const { rerender } = render(<Abacus animationStep={snapshot} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    rerender(<Abacus animationStep={null} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('onChange が値変化時に呼ばれる', () => {
    const handleChange = vi.fn();
    render(<Abacus onChange={handleChange} />);
    // 初期レンダリングで onChange(0) が呼ばれる
    expect(handleChange).toHaveBeenCalledWith(0);
  });

  it('リセットボタンをクリックすると値が 0 に戻る', () => {
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true;
    render(<Abacus animationStep={snapshot} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    fireEvent.click(screen.getByText('リセット'));
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
```

- [ ] **Step 5: テストを実行して全テストがPASSすることを確認する**

```bash
npm test
```

Expected: 既存テスト + 新規テストが全てPASS

- [ ] **Step 6: コミットする**

```bash
git add src/components/common/Button.test.tsx src/components/Abacus/Bead.test.tsx src/components/Abacus/Column.test.tsx src/components/Abacus/Abacus.test.tsx
git commit -m "test: Bead・Column・Abacus・Button のコンポーネントテストを追加する"
```

---

## 完了確認チェックリスト

- [ ] `npm test` が全テストPASS
- [ ] `npm run build` がエラーなし
- [ ] `npm run lint` がエラーなし
- [ ] 地珠クリックで連動する（例：3番目をクリックすると1〜3がON）
- [ ] チュートリアルのステップ切り替えで珠がリセットされる
- [ ] Beadがキーボード（Tab→Enter/Space）で操作できる
- [ ] ブラウザのDevToolsでService Workerが登録されている
- [ ] Lighthouseでmanifestが認識されている
