# そろばん学習Webアプリ 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Vite + React + TypeScript でそろばん学習Webアプリを構築する（外部ライブラリなし・ブラウザ完結）

**Architecture:** App.tsx が AppMode state を保持し、Top/Tutorial/FreePractice/TimerPractice の4ページをレンダリング切り替えする。Abacus コンポーネントは全モードで共通利用し、animationStep props でチュートリアルアニメーションを制御する。ロジックはカスタムフックに分離し、UIコンポーネントは表示のみに集中させる。

**Tech Stack:** Vite, React 18, TypeScript, CSS Modules（外部ライブラリなし）

---

## ファイル構成

```
src/
├── main.tsx
├── App.tsx
├── App.module.css
├── index.css
├── types/
│   ├── mode.ts
│   ├── abacus.ts
│   └── problem.ts
├── constants/
│   ├── appConfig.ts
│   └── tutorialContent.ts
├── utils/
│   ├── abacusCalculator.ts
│   └── storage.ts
├── hooks/
│   ├── useAbacus.ts
│   └── useTimer.ts
├── components/
│   ├── Abacus/
│   │   ├── Abacus.tsx
│   │   ├── Abacus.module.css
│   │   ├── Column.tsx
│   │   ├── Column.module.css
│   │   ├── Bead.tsx
│   │   └── Bead.module.css
│   ├── Timer/
│   │   ├── Timer.tsx
│   │   ├── Timer.module.css
│   │   ├── TimerInput.tsx
│   │   └── TimerInput.module.css
│   └── common/
│       ├── Button.tsx
│       └── Button.module.css
└── pages/
    ├── TopPage/
    │   ├── TopPage.tsx
    │   └── TopPage.module.css
    ├── TutorialPage/
    │   ├── TutorialPage.tsx
    │   ├── TutorialPage.module.css
    │   ├── TutorialStep.tsx
    │   └── TutorialStep.module.css
    ├── FreePracticePage/
    │   ├── FreePracticePage.tsx
    │   └── FreePracticePage.module.css
    └── TimerPracticePage/
        ├── TimerPracticePage.tsx
        └── TimerPracticePage.module.css
```

---

## Task 1: プロジェクトのセットアップ

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/index.css`

- [ ] **Step 1: Viteプロジェクトを初期化する**

```bash
cd /mnt/storage/projects/abacus-learning-app
npm create vite@latest . -- --template react-ts
```

プロンプトが出た場合は "Ignore files and continue" を選択する。

- [ ] **Step 2: 依存パッケージをインストールする**

```bash
npm install
```

- [ ] **Step 3: 不要なボイラープレートファイルを削除する**

```bash
rm -f src/App.css src/assets/react.svg public/vite.svg
```

- [ ] **Step 4: `src/index.css` をリセットスタイルに書き換える**

`src/index.css` の内容を以下に置き換える：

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
```

- [ ] **Step 5: 開発サーバーが起動することを確認する**

```bash
npm run dev &
sleep 3
curl -s -o /dev/null -w "%{http_code}" http://localhost:5173
```

期待値：`200`

- [ ] **Step 6: 開発サーバーを停止してコミットする**

```bash
kill %1
git init
git add package.json vite.config.ts tsconfig.json tsconfig.node.json index.html src/
git commit -m "feat: Viteプロジェクトの初期セットアップ"
```

---

## Task 2: 型定義の作成

**Files:**
- Create: `src/types/mode.ts`
- Create: `src/types/abacus.ts`
- Create: `src/types/problem.ts`

- [ ] **Step 1: `src/types/mode.ts` を作成する**

```typescript
export type AppMode = 'top' | 'tutorial' | 'freePractice' | 'timerPractice';
```

- [ ] **Step 2: `src/types/abacus.ts` を作成する**

```typescript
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
```

- [ ] **Step 3: `src/types/problem.ts` を作成する**

```typescript
// 将来の問題集機能向け型定義（今回は実装しない）
export type OperationType = 'add' | 'subtract' | 'multiply' | 'divide';

export interface Question {
  operand1: number;
  operand2: number;
  operationType: OperationType;
  answer: number;
}
```

- [ ] **Step 4: 型チェックが通ることを確認する**

```bash
npx tsc --noEmit
```

期待値：エラーなし

- [ ] **Step 5: コミットする**

```bash
git add src/types/
git commit -m "feat: ドメイン型定義を追加（AbacusState, AppMode, Question）"
```

---

## Task 3: ユーティリティ関数の作成

**Files:**
- Create: `src/utils/abacusCalculator.ts`
- Create: `src/utils/storage.ts`
- Create: `src/constants/appConfig.ts`

- [ ] **Step 1: `src/constants/appConfig.ts` を作成する**

```typescript
export const ABACUS_DIGITS = 5;

export const TIMER_MAX_SECONDS = 24 * 60 * 60; // 86400秒（24時間）

export const BREAKPOINT_MOBILE = 480;
export const BREAKPOINT_TABLET = 768;
```

- [ ] **Step 2: `src/utils/abacusCalculator.ts` を作成する**

```typescript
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
```

- [ ] **Step 3: `src/utils/abacusCalculator.ts` の単体テストを作成する**

`src/utils/abacusCalculator.test.ts` を作成する：

```typescript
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
    // 一の位: 5（五珠ON）
    state[0].heavenBead.isActive = true;
    // 十の位: 4（一珠4個ON）
    state[1].earthBeads[0].isActive = true;
    state[1].earthBeads[1].isActive = true;
    state[1].earthBeads[2].isActive = true;
    state[1].earthBeads[3].isActive = true;
    // 百の位: 3
    state[2].earthBeads[0].isActive = true;
    state[2].earthBeads[1].isActive = true;
    state[2].earthBeads[2].isActive = true;
    // 千の位: 2
    state[3].earthBeads[0].isActive = true;
    state[3].earthBeads[1].isActive = true;
    // 万の位: 1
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
```

- [ ] **Step 4: vitestを設定してテストを実行する**

`vite.config.ts` に以下を追加する：

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

`package.json` の `scripts` に追加する：

```json
"test": "vitest run",
"test:watch": "vitest"
```

```bash
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom
npm test
```

期待値：全テストPASS

- [ ] **Step 5: `src/utils/storage.ts` を作成する**

```typescript
// localStorage の抽象化（将来の学習履歴機能向け）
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

- [ ] **Step 6: コミットする**

```bash
git add src/utils/ src/constants/ vite.config.ts package.json
git commit -m "feat: ユーティリティ関数・定数・テストを追加"
```

---

## Task 4: useAbacus フックの作成

**Files:**
- Create: `src/hooks/useAbacus.ts`

- [ ] **Step 1: `src/hooks/useAbacus.ts` を作成する**

```typescript
import { useState, useCallback } from 'react';
import type { AbacusState, AbacusSnapshot } from '../types/abacus';
import { createInitialAbacusState, calcAbacusValue } from '../utils/abacusCalculator';

export function useAbacus() {
  const [state, setState] = useState<AbacusState>(createInitialAbacusState);

  const value = calcAbacusValue(state);

  const toggleHeavenBead = useCallback((columnIndex: number) => {
    setState((prev) => {
      const next = prev.map((col, i) => {
        if (i !== columnIndex) return col;
        return {
          ...col,
          heavenBead: { isActive: !col.heavenBead.isActive },
        };
      }) as AbacusState;
      return next;
    });
  }, []);

  const toggleEarthBead = useCallback((columnIndex: number, beadIndex: number) => {
    setState((prev) => {
      const next = prev.map((col, i) => {
        if (i !== columnIndex) return col;
        const newEarthBeads = col.earthBeads.map((bead, j) => {
          if (j !== beadIndex) return bead;
          return { isActive: !bead.isActive };
        }) as typeof col.earthBeads;
        return { ...col, earthBeads: newEarthBeads };
      }) as AbacusState;
      return next;
    });
  }, []);

  const resetAbacus = useCallback(() => {
    setState(createInitialAbacusState());
  }, []);

  const applySnapshot = useCallback((snapshot: AbacusSnapshot) => {
    // スナップショットのディープコピーを適用する
    setState(
      snapshot.map((col) => ({
        heavenBead: { ...col.heavenBead },
        earthBeads: col.earthBeads.map((b) => ({ ...b })) as typeof col.earthBeads,
      })) as AbacusState
    );
  }, []);

  return { state, value, toggleHeavenBead, toggleEarthBead, resetAbacus, applySnapshot };
}
```

- [ ] **Step 2: `src/hooks/useAbacus.test.ts` を作成する**

```typescript
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAbacus } from './useAbacus';

describe('useAbacus', () => {
  it('初期値は0', () => {
    const { result } = renderHook(() => useAbacus());
    expect(result.current.value).toBe(0);
  });

  it('toggleHeavenBead で五珠をONにすると値が5になる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(0);
    });
    expect(result.current.value).toBe(5);
  });

  it('toggleHeavenBead を2回呼ぶと元に戻る', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(0);
      result.current.toggleHeavenBead(0);
    });
    expect(result.current.value).toBe(0);
  });

  it('toggleEarthBead で一珠をONにすると値が1になる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleEarthBead(0, 0);
    });
    expect(result.current.value).toBe(1);
  });

  it('十の位の五珠をONにすると値が50になる', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(1);
    });
    expect(result.current.value).toBe(50);
  });

  it('resetAbacus で値が0に戻る', () => {
    const { result } = renderHook(() => useAbacus());
    act(() => {
      result.current.toggleHeavenBead(0);
      result.current.toggleEarthBead(0, 0);
      result.current.resetAbacus();
    });
    expect(result.current.value).toBe(0);
  });

  it('applySnapshot でスナップショットを適用できる', () => {
    const { result } = renderHook(() => useAbacus());
    // 一の位が7（五珠ON + 一珠2個ON）のスナップショット
    const { createInitialAbacusState } = require('../utils/abacusCalculator');
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true;
    snapshot[0].earthBeads[0].isActive = true;
    snapshot[0].earthBeads[1].isActive = true;
    act(() => {
      result.current.applySnapshot(snapshot);
    });
    expect(result.current.value).toBe(7);
  });
});
```

- [ ] **Step 3: テストを実行する**

```bash
npm test
```

期待値：全テストPASS

- [ ] **Step 4: コミットする**

```bash
git add src/hooks/useAbacus.ts src/hooks/useAbacus.test.ts
git commit -m "feat: useAbacus フックを追加"
```

---

## Task 5: useTimer フックの作成

**Files:**
- Create: `src/hooks/useTimer.ts`

- [ ] **Step 1: `src/hooks/useTimer.ts` を作成する**

```typescript
import { useState, useEffect, useCallback, useRef } from 'react';
import type { TimerConfig } from '../types/abacus';
import { TIMER_MAX_SECONDS } from '../constants/appConfig';

export function configToSeconds(config: TimerConfig): number {
  return Math.min(
    config.hours * 3600 + config.minutes * 60 + config.seconds,
    TIMER_MAX_SECONDS
  );
}

export function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function useTimer() {
  const [config, setConfig] = useState<TimerConfig>({ hours: 0, minutes: 0, seconds: 0 });
  const [remaining, setRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const start = useCallback(() => {
    if (remaining === 0) {
      const total = configToSeconds(config);
      if (total === 0) return;
      setRemaining(total);
    }
    setIsFinished(false);
    setIsRunning(true);
  }, [config, remaining]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setRemaining(0);
  }, []);

  return { config, setConfig, remaining, isRunning, isFinished, start, pause, reset };
}
```

- [ ] **Step 2: `src/hooks/useTimer.test.ts` を作成する**

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTimer, formatTime, configToSeconds } from './useTimer';

describe('formatTime', () => {
  it('0秒を 00:00:00 に変換する', () => {
    expect(formatTime(0)).toBe('00:00:00');
  });

  it('3661秒を 01:01:01 に変換する', () => {
    expect(formatTime(3661)).toBe('01:01:01');
  });

  it('86399秒を 23:59:59 に変換する', () => {
    expect(formatTime(86399)).toBe('23:59:59');
  });
});

describe('configToSeconds', () => {
  it('1時間2分3秒を3723秒に変換する', () => {
    expect(configToSeconds({ hours: 1, minutes: 2, seconds: 3 })).toBe(3723);
  });

  it('最大値を86400秒にクランプする', () => {
    expect(configToSeconds({ hours: 25, minutes: 0, seconds: 0 })).toBe(86400);
  });
});

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('初期状態: remaining=0, isRunning=false, isFinished=false', () => {
    const { result } = renderHook(() => useTimer());
    expect(result.current.remaining).toBe(0);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.isFinished).toBe(false);
  });

  it('start() でカウントダウンが始まる', () => {
    const { result } = renderHook(() => useTimer());
    act(() => {
      result.current.setConfig({ hours: 0, minutes: 0, seconds: 5 });
    });
    act(() => {
      result.current.start();
    });
    expect(result.current.isRunning).toBe(true);
    expect(result.current.remaining).toBe(5);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.remaining).toBe(3);
  });

  it('0秒になると isFinished=true になる', () => {
    const { result } = renderHook(() => useTimer());
    act(() => {
      result.current.setConfig({ hours: 0, minutes: 0, seconds: 2 });
    });
    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.isFinished).toBe(true);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.remaining).toBe(0);
  });

  it('reset() で状態が初期化される', () => {
    const { result } = renderHook(() => useTimer());
    act(() => {
      result.current.setConfig({ hours: 0, minutes: 0, seconds: 5 });
    });
    act(() => {
      result.current.start();
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.remaining).toBe(0);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.isFinished).toBe(false);
  });
});
```

- [ ] **Step 3: テストを実行する**

```bash
npm test
```

期待値：全テストPASS

- [ ] **Step 4: コミットする**

```bash
git add src/hooks/useTimer.ts src/hooks/useTimer.test.ts
git commit -m "feat: useTimer フックを追加"
```

---

## Task 6: 共通コンポーネントの作成（Button）

**Files:**
- Create: `src/components/common/Button.tsx`
- Create: `src/components/common/Button.module.css`

- [ ] **Step 1: `src/components/common/Button.tsx` を作成する**

```typescript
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

- [ ] **Step 2: `src/components/common/Button.module.css` を作成する**

```css
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  transition: background-color 0.15s, transform 0.1s;
  min-height: 44px;
  min-width: 44px;
}

.button:active:not(:disabled) {
  transform: scale(0.97);
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.primary {
  background-color: #e86c3a;
  color: #fff;
}

.primary:hover:not(:disabled) {
  background-color: #d45c2a;
}

.secondary {
  background-color: #f0ebe3;
  color: #1a1a1a;
  border: 1px solid #d4c9b8;
}

.secondary:hover:not(:disabled) {
  background-color: #e5dfd5;
}

.danger {
  background-color: #e84444;
  color: #fff;
}

.danger:hover:not(:disabled) {
  background-color: #cc3333;
}

.fullWidth {
  width: 100%;
}
```

- [ ] **Step 3: コミットする**

```bash
git add src/components/common/
git commit -m "feat: Button コンポーネントを追加"
```

---

## Task 7: Abacus コンポーネントの作成

**Files:**
- Create: `src/components/Abacus/Bead.tsx`
- Create: `src/components/Abacus/Bead.module.css`
- Create: `src/components/Abacus/Column.tsx`
- Create: `src/components/Abacus/Column.module.css`
- Create: `src/components/Abacus/Abacus.tsx`
- Create: `src/components/Abacus/Abacus.module.css`

- [ ] **Step 1: `src/components/Abacus/Bead.tsx` を作成する**

```typescript
import styles from './Bead.module.css';

interface BeadProps {
  isActive: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  type: 'heaven' | 'earth';
}

export function Bead({ isActive, isHighlighted, onClick, type }: BeadProps) {
  return (
    <div
      className={[
        styles.bead,
        styles[type],
        isActive ? styles.active : styles.inactive,
        isHighlighted ? styles.highlighted : '',
      ].join(' ')}
      onClick={onClick}
      role="button"
      aria-pressed={isActive}
    />
  );
}
```

- [ ] **Step 2: `src/components/Abacus/Bead.module.css` を作成する**

```css
.bead {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  position: relative;
}

@media (prefers-reduced-motion: reduce) {
  .bead {
    transition: none;
  }
}

.heaven {
  background: radial-gradient(circle at 35% 35%, #f5c842, #d4962a);
  border: 2px solid #b87a1a;
}

.earth {
  background: radial-gradient(circle at 35% 35%, #6ba3e8, #3a6fbd);
  border: 2px solid #2a559a;
}

.active {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

.inactive {
  opacity: 0.5;
}

.highlighted {
  box-shadow: 0 0 12px 4px rgba(255, 200, 0, 0.8);
  animation: pulse 0.8s ease-in-out infinite alternate;
}

@keyframes pulse {
  from {
    box-shadow: 0 0 8px 2px rgba(255, 200, 0, 0.6);
  }
  to {
    box-shadow: 0 0 16px 6px rgba(255, 200, 0, 1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .highlighted {
    animation: none;
    outline: 3px solid #ffc800;
  }
}
```

- [ ] **Step 3: `src/components/Abacus/Column.tsx` を作成する**

```typescript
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

export function Column({
  columnState,
  columnIndex,
  targetSnapshot,
  onToggleHeavenBead,
  onToggleEarthBead,
}: ColumnProps) {
  const targetColumn = targetSnapshot?.[columnIndex] ?? null;

  const isHeavenHighlighted =
    targetColumn !== null &&
    targetColumn.heavenBead.isActive !== columnState.heavenBead.isActive;

  return (
    <div className={styles.column}>
      {/* 五珠エリア */}
      <div className={styles.heavenArea}>
        <Bead
          type="heaven"
          isActive={columnState.heavenBead.isActive}
          isHighlighted={isHeavenHighlighted}
          onClick={() => onToggleHeavenBead(columnIndex)}
        />
      </div>

      {/* 梁 */}
      <div className={styles.beam} />

      {/* 一珠エリア */}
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
            />
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: `src/components/Abacus/Column.module.css` を作成する**

```css
.column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0 6px;
  position: relative;
}

.column::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 4px;
  background-color: #8b5e2a;
  transform: translateX(-50%);
  z-index: -1;
  border-radius: 2px;
}

.heavenArea {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 4px;
}

.beam {
  width: 100%;
  height: 6px;
  background-color: #5c3a1a;
  border-radius: 3px;
  position: relative;
  z-index: 1;
}

.earthArea {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding-top: 4px;
}
```

- [ ] **Step 5: `src/components/Abacus/Abacus.tsx` を作成する**

```typescript
import { useEffect } from 'react';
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

  // animationStep が変わったらスナップショットを適用する
  useEffect(() => {
    if (animationStep) {
      applySnapshot(animationStep);
    }
  }, [animationStep, applySnapshot]);

  // 値が変わったら onChange を呼ぶ
  useEffect(() => {
    onChange?.(value);
  }, [value, onChange]);

  // 桁ラベル（右から一・十・百・千・万）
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

- [ ] **Step 6: `src/components/Abacus/Abacus.module.css` を作成する**

```css
.wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.frame {
  display: flex;
  flex-direction: row;
  background-color: #c8922a;
  border: 4px solid #8b5e1a;
  border-radius: 8px;
  padding: 12px 8px;
  gap: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.digitLabels {
  display: flex;
  flex-direction: row;
  gap: 0;
}

.digitLabel {
  width: 56px;
  text-align: center;
  font-size: 0.75rem;
  color: #666;
}

.valueDisplay {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.valueLabel {
  font-weight: 400;
  color: #666;
}

.value {
  font-size: 1.5rem;
  color: #e86c3a;
}

.resetArea {
  margin-top: 4px;
}

.resetButton {
  padding: 0.5rem 1.25rem;
  background-color: #f0ebe3;
  border: 1px solid #d4c9b8;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  color: #555;
  cursor: pointer;
  min-height: 44px;
}

.resetButton:hover {
  background-color: #e5dfd5;
}

@media (max-width: 480px) {
  .frame {
    padding: 8px 4px;
  }

  .digitLabel {
    width: 48px;
    font-size: 0.65rem;
  }
}
```

- [ ] **Step 7: コミットする**

```bash
git add src/components/Abacus/
git commit -m "feat: Abacus コンポーネントを追加（珠・列・そろばん全体）"
```

---

## Task 8: Timer コンポーネントの作成

**Files:**
- Create: `src/components/Timer/TimerInput.tsx`
- Create: `src/components/Timer/TimerInput.module.css`
- Create: `src/components/Timer/Timer.tsx`
- Create: `src/components/Timer/Timer.module.css`

- [ ] **Step 1: `src/components/Timer/TimerInput.tsx` を作成する**

```typescript
import type { TimerConfig } from '../../types/abacus';
import styles from './TimerInput.module.css';

interface TimerInputProps {
  config: TimerConfig;
  onChange: (config: TimerConfig) => void;
  disabled?: boolean;
}

export function TimerInput({ config, onChange, disabled = false }: TimerInputProps) {
  const handleChange = (field: keyof TimerConfig, raw: string) => {
    const num = Math.max(0, parseInt(raw, 10) || 0);
    const clamped =
      field === 'hours' ? Math.min(num, 23) :
      field === 'minutes' ? Math.min(num, 59) :
      Math.min(num, 59);
    onChange({ ...config, [field]: clamped });
  };

  return (
    <div className={styles.wrapper}>
      <label className={styles.label}>
        <input
          type="number"
          className={styles.input}
          value={config.hours}
          min={0}
          max={23}
          disabled={disabled}
          onChange={(e) => handleChange('hours', e.target.value)}
        />
        <span className={styles.unit}>時間</span>
      </label>
      <span className={styles.separator}>:</span>
      <label className={styles.label}>
        <input
          type="number"
          className={styles.input}
          value={config.minutes}
          min={0}
          max={59}
          disabled={disabled}
          onChange={(e) => handleChange('minutes', e.target.value)}
        />
        <span className={styles.unit}>分</span>
      </label>
      <span className={styles.separator}>:</span>
      <label className={styles.label}>
        <input
          type="number"
          className={styles.input}
          value={config.seconds}
          min={0}
          max={59}
          disabled={disabled}
          onChange={(e) => handleChange('seconds', e.target.value)}
        />
        <span className={styles.unit}>秒</span>
      </label>
    </div>
  );
}
```

- [ ] **Step 2: `src/components/Timer/TimerInput.module.css` を作成する**

```css
.wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.input {
  width: 64px;
  padding: 0.5rem;
  font-size: 1.25rem;
  text-align: center;
  border: 2px solid #d4c9b8;
  border-radius: 0.5rem;
  background-color: #fff;
  min-height: 44px;
}

.input:focus {
  outline: none;
  border-color: #e86c3a;
}

.input:disabled {
  background-color: #f0ebe3;
  color: #999;
}

.unit {
  font-size: 0.75rem;
  color: #888;
}

.separator {
  font-size: 1.5rem;
  font-weight: 700;
  color: #555;
  padding-bottom: 16px;
}
```

- [ ] **Step 3: `src/components/Timer/Timer.tsx` を作成する**

```typescript
import { useTimer, formatTime } from '../../hooks/useTimer';
import { TimerInput } from './TimerInput';
import { Button } from '../common/Button';
import styles from './Timer.module.css';

export function Timer() {
  const { config, setConfig, remaining, isRunning, isFinished, start, pause, reset } =
    useTimer();

  return (
    <div className={styles.wrapper}>
      <TimerInput config={config} onChange={setConfig} disabled={isRunning} />

      <div className={styles.display}>
        <span className={[styles.time, isFinished ? styles.finished : ''].join(' ')}>
          {formatTime(remaining)}
        </span>
      </div>

      {isFinished && (
        <div className={styles.alert} role="alert">
          ⏰ 時間切れ！
        </div>
      )}

      <div className={styles.controls}>
        {!isRunning ? (
          <Button onClick={start} variant="primary">
            {remaining > 0 ? '再開' : 'スタート'}
          </Button>
        ) : (
          <Button onClick={pause} variant="secondary">
            一時停止
          </Button>
        )}
        <Button onClick={reset} variant="secondary">
          リセット
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: `src/components/Timer/Timer.module.css` を作成する**

```css
.wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.display {
  background-color: #1a1a1a;
  color: #fff;
  border-radius: 8px;
  padding: 12px 24px;
  min-width: 200px;
  text-align: center;
}

.time {
  font-size: 2.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.05em;
}

.finished {
  color: #ff6b6b;
  animation: blink 1s step-end infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

@media (prefers-reduced-motion: reduce) {
  .finished {
    animation: none;
    color: #ff6b6b;
  }
}

.alert {
  background-color: #fff3cd;
  border: 2px solid #e86c3a;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.controls {
  display: flex;
  gap: 12px;
}
```

- [ ] **Step 5: コミットする**

```bash
git add src/components/Timer/
git commit -m "feat: Timer・TimerInput コンポーネントを追加"
```

---

## Task 9: トップページの作成

**Files:**
- Create: `src/pages/TopPage/TopPage.tsx`
- Create: `src/pages/TopPage/TopPage.module.css`

- [ ] **Step 1: `src/pages/TopPage/TopPage.tsx` を作成する**

```typescript
import type { AppMode } from '../../types/mode';
import { Button } from '../../components/common/Button';
import styles from './TopPage.module.css';

interface TopPageProps {
  onSelectMode: (mode: AppMode) => void;
}

export function TopPage({ onSelectMode }: TopPageProps) {
  const modes: { mode: AppMode; label: string; description: string; emoji: string }[] = [
    {
      mode: 'tutorial',
      label: 'チュートリアル',
      description: 'たし算・ひき算・かけ算・わり算をステップで学ぼう',
      emoji: '📖',
    },
    {
      mode: 'freePractice',
      label: '自由練習',
      description: 'そろばんを自由に動かして感覚をつかもう',
      emoji: '🎯',
    },
    {
      mode: 'timerPractice',
      label: 'タイマー練習',
      description: '時間を計りながら教科書の問題を解こう',
      emoji: '⏱️',
    },
  ];

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <h1 className={styles.title}>そろばん練習</h1>
        <p className={styles.subtitle}>モードを選んでね</p>
      </header>
      <main className={styles.modeList}>
        {modes.map(({ mode, label, description, emoji }) => (
          <button
            key={mode}
            className={styles.modeCard}
            onClick={() => onSelectMode(mode)}
          >
            <span className={styles.modeEmoji}>{emoji}</span>
            <span className={styles.modeLabel}>{label}</span>
            <span className={styles.modeDescription}>{description}</span>
          </button>
        ))}
      </main>
    </div>
  );
}
```

- [ ] **Step 2: `src/pages/TopPage/TopPage.module.css` を作成する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1rem;
  gap: 2rem;
}

.header {
  text-align: center;
}

.title {
  font-size: 2rem;
  font-weight: 800;
  color: #1a1a1a;
}

.subtitle {
  font-size: 1rem;
  color: #888;
  margin-top: 0.5rem;
}

.modeList {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 400px;
}

.modeCard {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 1.25rem 1.5rem;
  background-color: #fff;
  border: 2px solid #e8e0d0;
  border-radius: 1rem;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s, transform 0.1s, box-shadow 0.15s;
  min-height: 44px;
}

.modeCard:hover {
  border-color: #e86c3a;
  box-shadow: 0 4px 12px rgba(232, 108, 58, 0.15);
  transform: translateY(-2px);
}

.modeCard:active {
  transform: translateY(0);
}

.modeEmoji {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.modeLabel {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.modeDescription {
  font-size: 0.875rem;
  color: #666;
  margin-top: 0.25rem;
}
```

- [ ] **Step 3: コミットする**

```bash
git add src/pages/TopPage/
git commit -m "feat: TopPage（モード選択画面）を追加"
```

---

## Task 10: 自由練習ページの作成

**Files:**
- Create: `src/pages/FreePracticePage/FreePracticePage.tsx`
- Create: `src/pages/FreePracticePage/FreePracticePage.module.css`

- [ ] **Step 1: `src/pages/FreePracticePage/FreePracticePage.tsx` を作成する**

```typescript
import { Abacus } from '../../components/Abacus/Abacus';
import { Button } from '../../components/common/Button';
import styles from './FreePracticePage.module.css';

interface FreePracticePageProps {
  onBack: () => void;
}

export function FreePracticePage({ onBack }: FreePracticePageProps) {
  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Button onClick={onBack} variant="secondary">
          ← トップへ戻る
        </Button>
        <h1 className={styles.title}>自由練習</h1>
      </header>
      <main className={styles.main}>
        <p className={styles.description}>珠をクリック（またはタップ）して動かしてみよう</p>
        <Abacus />
      </main>
    </div>
  );
}
```

- [ ] **Step 2: `src/pages/FreePracticePage/FreePracticePage.module.css` を作成する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  gap: 1.5rem;
}

.header {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
}

.main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.description {
  font-size: 0.9rem;
  color: #666;
}
```

- [ ] **Step 3: コミットする**

```bash
git add src/pages/FreePracticePage/
git commit -m "feat: FreePracticePage（自由練習）を追加"
```

---

## Task 11: タイマー練習ページの作成

**Files:**
- Create: `src/pages/TimerPracticePage/TimerPracticePage.tsx`
- Create: `src/pages/TimerPracticePage/TimerPracticePage.module.css`

- [ ] **Step 1: `src/pages/TimerPracticePage/TimerPracticePage.tsx` を作成する**

```typescript
import { Timer } from '../../components/Timer/Timer';
import { Abacus } from '../../components/Abacus/Abacus';
import { Button } from '../../components/common/Button';
import styles from './TimerPracticePage.module.css';

interface TimerPracticePageProps {
  onBack: () => void;
}

export function TimerPracticePage({ onBack }: TimerPracticePageProps) {
  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Button onClick={onBack} variant="secondary">
          ← トップへ戻る
        </Button>
        <h1 className={styles.title}>タイマー練習</h1>
      </header>
      <main className={styles.main}>
        <section className={styles.timerSection}>
          <h2 className={styles.sectionTitle}>タイマー</h2>
          <Timer />
        </section>
        <section className={styles.abacusSection}>
          <h2 className={styles.sectionTitle}>そろばん</h2>
          <p className={styles.hint}>教科書の問題を見ながら解いてみよう</p>
          <Abacus />
        </section>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: `src/pages/TimerPracticePage/TimerPracticePage.module.css` を作成する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  gap: 1.5rem;
}

.header {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
}

.main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

.timerSection,
.abacusSection {
  width: 100%;
  max-width: 600px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.sectionTitle {
  font-size: 1.1rem;
  font-weight: 700;
  color: #555;
  align-self: flex-start;
}

.hint {
  font-size: 0.875rem;
  color: #888;
}
```

- [ ] **Step 3: コミットする**

```bash
git add src/pages/TimerPracticePage/
git commit -m "feat: TimerPracticePage（タイマー練習）を追加"
```

---

## Task 12: チュートリアルコンテンツ定義

**Files:**
- Create: `src/constants/tutorialContent.ts`

- [ ] **Step 1: `src/constants/tutorialContent.ts` を作成する**

チュートリアルのステップ型と、たし算のサンプルコンテンツを定義する。

```typescript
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
        description: 'かけ算は「同じ数をくり返しますたし算」です。例えば「3 × 4」は「3を4回たす」のと同じです。',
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
```

- [ ] **Step 2: 型チェックが通ることを確認する**

```bash
npx tsc --noEmit
```

期待値：エラーなし

- [ ] **Step 3: コミットする**

```bash
git add src/constants/tutorialContent.ts
git commit -m "feat: チュートリアルコンテンツ定義を追加"
```

---

## Task 13: チュートリアルページの作成

**Files:**
- Create: `src/pages/TutorialPage/TutorialStep.tsx`
- Create: `src/pages/TutorialPage/TutorialStep.module.css`
- Create: `src/pages/TutorialPage/TutorialPage.tsx`
- Create: `src/pages/TutorialPage/TutorialPage.module.css`

- [ ] **Step 1: `src/pages/TutorialPage/TutorialStep.tsx` を作成する**

```typescript
import type { TutorialStep as TutorialStepType } from '../../constants/tutorialContent';
import { Abacus } from '../../components/Abacus/Abacus';
import { Button } from '../../components/common/Button';
import styles from './TutorialStep.module.css';

interface TutorialStepProps {
  step: TutorialStepType;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
}

export function TutorialStep({
  step,
  stepIndex,
  totalSteps,
  onNext,
  onPrev,
}: TutorialStepProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.progress}>
        {stepIndex + 1} / {totalSteps}
      </div>
      <h2 className={styles.title}>{step.title}</h2>
      <p className={styles.description}>{step.description}</p>

      <div className={styles.abacusArea}>
        <Abacus animationStep={step.abacusSnapshot ?? null} />
      </div>

      <div className={styles.navigation}>
        <Button onClick={onPrev} variant="secondary" disabled={stepIndex === 0}>
          ← 前へ
        </Button>
        <Button
          onClick={onNext}
          variant="primary"
          disabled={stepIndex === totalSteps - 1}
        >
          次へ →
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: `src/pages/TutorialPage/TutorialStep.module.css` を作成する**

```css
.wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding: 1rem;
}

.progress {
  font-size: 0.875rem;
  color: #888;
  align-self: flex-end;
}

.title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
  text-align: center;
}

.description {
  font-size: 1rem;
  color: #333;
  line-height: 1.75;
  text-align: center;
  max-width: 480px;
}

.abacusArea {
  margin: 0.5rem 0;
}

.navigation {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}
```

- [ ] **Step 3: `src/pages/TutorialPage/TutorialPage.tsx` を作成する**

```typescript
import { useState } from 'react';
import { TUTORIAL_CHAPTERS } from '../../constants/tutorialContent';
import type { OperationType } from '../../types/problem';
import { TutorialStep } from './TutorialStep';
import { Button } from '../../components/common/Button';
import styles from './TutorialPage.module.css';

interface TutorialPageProps {
  onBack: () => void;
}

export function TutorialPage({ onBack }: TutorialPageProps) {
  const [selectedOperation, setSelectedOperation] = useState<OperationType | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const chapter = TUTORIAL_CHAPTERS.find((c) => c.operationType === selectedOperation);

  const handleSelectOperation = (op: OperationType) => {
    setSelectedOperation(op);
    setStepIndex(0);
  };

  const handleBack = () => {
    if (selectedOperation) {
      setSelectedOperation(null);
    } else {
      onBack();
    }
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Button onClick={handleBack} variant="secondary">
          ← {selectedOperation ? '演算選択へ' : 'トップへ戻る'}
        </Button>
        <h1 className={styles.title}>
          チュートリアル{chapter ? `：${chapter.label}` : ''}
        </h1>
      </header>

      {!selectedOperation && (
        <main className={styles.chapterList}>
          <p className={styles.lead}>学びたい演算を選んでね</p>
          {TUTORIAL_CHAPTERS.map((ch) => (
            <button
              key={ch.operationType}
              className={styles.chapterCard}
              onClick={() => handleSelectOperation(ch.operationType)}
            >
              <span className={styles.chapterLabel}>{ch.label}</span>
              <span className={styles.chapterCount}>{ch.steps.length}ステップ</span>
            </button>
          ))}
        </main>
      )}

      {chapter && (
        <main className={styles.stepArea}>
          <TutorialStep
            step={chapter.steps[stepIndex]}
            stepIndex={stepIndex}
            totalSteps={chapter.steps.length}
            onNext={() => setStepIndex((i) => Math.min(i + 1, chapter.steps.length - 1))}
            onPrev={() => setStepIndex((i) => Math.max(i - 1, 0))}
          />
        </main>
      )}
    </div>
  );
}
```

- [ ] **Step 4: `src/pages/TutorialPage/TutorialPage.module.css` を作成する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  gap: 1.5rem;
}

.header {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
}

.chapterList {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
}

.lead {
  font-size: 1rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.chapterCard {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 360px;
  padding: 1rem 1.5rem;
  background-color: #fff;
  border: 2px solid #e8e0d0;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: border-color 0.15s, transform 0.1s;
  min-height: 44px;
}

.chapterCard:hover {
  border-color: #e86c3a;
  transform: translateY(-2px);
}

.chapterLabel {
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a1a;
}

.chapterCount {
  font-size: 0.8rem;
  color: #888;
}

.stepArea {
  flex: 1;
}
```

- [ ] **Step 5: コミットする**

```bash
git add src/pages/TutorialPage/
git commit -m "feat: TutorialPage（チュートリアル）を追加"
```

---

## Task 14: App.tsx の組み立てと最終確認

**Files:**
- Modify: `src/App.tsx`
- Create: `src/App.module.css`

- [ ] **Step 1: `src/App.tsx` を作成する**

```typescript
import { useState } from 'react';
import type { AppMode } from './types/mode';
import { TopPage } from './pages/TopPage/TopPage';
import { TutorialPage } from './pages/TutorialPage/TutorialPage';
import { FreePracticePage } from './pages/FreePracticePage/FreePracticePage';
import { TimerPracticePage } from './pages/TimerPracticePage/TimerPracticePage';
import styles from './App.module.css';

export default function App() {
  const [mode, setMode] = useState<AppMode>('top');

  return (
    <div className={styles.app}>
      {mode === 'top' && <TopPage onSelectMode={setMode} />}
      {mode === 'tutorial' && <TutorialPage onBack={() => setMode('top')} />}
      {mode === 'freePractice' && <FreePracticePage onBack={() => setMode('top')} />}
      {mode === 'timerPractice' && <TimerPracticePage onBack={() => setMode('top')} />}
    </div>
  );
}
```

- [ ] **Step 2: `src/App.module.css` を作成する**

```css
.app {
  max-width: 800px;
  margin: 0 auto;
  padding: 0;
}

@media (max-width: 480px) {
  .app {
    padding: 0;
  }
}
```

- [ ] **Step 3: 型チェックを実行する**

```bash
npx tsc --noEmit
```

期待値：エラーなし

- [ ] **Step 4: 全テストを実行する**

```bash
npm test
```

期待値：全テストPASS

- [ ] **Step 5: 開発サーバーで動作確認する**

```bash
npm run dev
```

ブラウザで `http://localhost:5173` を開き、以下を確認する：

- [ ] トップページでモード選択ができる
- [ ] チュートリアルモードで演算を選択し、ステップが表示される
- [ ] そろばんの珠をクリックで上下できる
- [ ] 値がリアルタイムで表示される
- [ ] 自由練習モードでそろばんを操作できる
- [ ] タイマー練習モードでタイマーが動作する
- [ ] モバイルサイズ（375px幅）でレイアウトが崩れない

- [ ] **Step 6: 最終コミットをする**

```bash
git add src/App.tsx src/App.module.css
git commit -m "feat: App.tsx を組み立て、全モードを統合"
```

---

## Task 15: ビルド確認

- [ ] **Step 1: プロダクションビルドを実行する**

```bash
npm run build
```

期待値：`dist/` フォルダが生成され、エラーなし

- [ ] **Step 2: ビルド成果物の動作確認**

```bash
npm run preview
```

`http://localhost:4173` で動作確認する。

- [ ] **Step 3: 最終コミット**

```bash
git add -A
git commit -m "chore: プロダクションビルド確認完了"
```
