# 設計ドキュメント：レビュー指摘対応

作成日：2026-05-26
対象レビュー：docs/reviews/20260525-MVP実装レビュー.md
総合方針：既存のコード構造・インターフェースを維持しつつ、各指摘を独立した修正として実施する

---

## 対象ファイル一覧

| 修正ファイル | 指摘番号 | 優先度 |
|---|---|---|
| `src/hooks/useAbacus.ts` | #1 | Critical |
| `src/hooks/useTimer.ts` | #2, #10 | Critical / Minor |
| `src/components/Abacus/Abacus.tsx` | #3, #6 | Important |
| `src/components/Abacus/Bead.tsx` | #4 | Important |
| `src/components/Abacus/Column.tsx` | #4 | Important |
| `src/components/common/Button.tsx` | #7 | Important |
| `src/utils/storage.ts` | #8 | Minor |
| `public/manifest.json`（新規） | #9 | Minor |
| `public/sw.js`（新規） | #9 | Minor |
| `index.html` | #9 | Minor |
| `src/index.css` | #12 | Minor |
| `src/components/Abacus/Bead.test.tsx`（新規） | #11 | Minor |
| `src/components/Abacus/Column.test.tsx`（新規） | #11 | Minor |
| `src/components/Abacus/Abacus.test.tsx`（新規） | #11 | Minor |
| `src/components/common/Button.test.tsx`（新規） | #11 | Minor |

---

## 修正詳細

### 1. 地珠の連動トグルロジック（Critical #1）

**対象：** `src/hooks/useAbacus.ts`

**問題：** `toggleEarthBead` が各珠を独立にON/OFFするため、「2番目だけONで1番目がOFF」という物理的に存在しない状態を許容している。

**修正方針：**

地珠インデックスの定義：
- `index 0`：梁に最も近い珠（値5を表す側）
- `index 3`：梁から最も遠い珠

連動ルール：
- クリックした珠が **inactive（下がっている）** → index 0〜クリック位置をすべてON（梁に向かって押し上げる）
- クリックした珠が **active（上がっている）** → クリック位置〜index 3をすべてOFF（梁から離す）

```typescript
// 修正後の toggleEarthBead イメージ
const toggleEarthBead = useCallback((columnIndex: number, beadIndex: number) => {
  setState((prev) => {
    const next = prev.map((col, i) => {
      if (i !== columnIndex) return col;
      const clickedBead = col.earthBeads[beadIndex];
      const newEarthBeads = col.earthBeads.map((bead, j) => {
        if (!clickedBead.isActive) {
          // 押し上げ：0〜beadIndex をON
          return { isActive: j <= beadIndex };
        } else {
          // 押し下げ：beadIndex〜3 をOFF
          return { isActive: j < beadIndex };
        }
      }) as typeof col.earthBeads;
      return { ...col, earthBeads: newEarthBeads };
    }) as AbacusState;
    return next;
  });
}, []);
```

全5桁に同一ロジックを適用する。`Column.tsx` および `Bead.tsx` の変更は不要。

---

### 2. `useTimer` の競合状態修正（Critical #2）

**対象：** `src/hooks/useTimer.ts`

**問題：** `start` 関数内で `setRemaining(total)` と `setIsRunning(true)` が別々の呼び出しになっており、React 18のconcurrent modeでバッチング挙動が変わった場合に壊れる可能性がある。

**修正方針：** `useReducer` に移行し、`START` アクション内で状態を一括更新する。

状態定義：
```typescript
type TimerState = {
  config: TimerConfig;
  remaining: number;
  isRunning: boolean;
  isFinished: boolean;
};
```

アクション定義：
```typescript
type TimerAction =
  | { type: 'START'; total: number }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'TICK' }
  | { type: 'SET_CONFIG'; config: TimerConfig };
```

フックの返り値インターフェースは変更しない（`config`, `setConfig`, `remaining`, `isRunning`, `isFinished`, `start`, `pause`, `reset`）。既存テストへの影響なし。

---

### 3. チュートリアルのステップ切り替えリセット（Important #6）

**対象：** `src/components/Abacus/Abacus.tsx`

**問題：** `animationStep` が `null`/`undefined` のステップに切り替わっても `resetAbacus()` が呼ばれず、前ステップの珠状態が残り続ける。

**修正方針：**

```typescript
useEffect(() => {
  if (animationStep) {
    applySnapshot(animationStep);
  } else {
    resetAbacus();
  }
}, [animationStep, applySnapshot, resetAbacus]);
```

`resetAbacus` を依存配列に追加する（`useCallback` で安定化済みのため無限ループは発生しない）。

---

### 4. `Bead` キーボード操作対応（Important #4）

**対象：** `src/components/Abacus/Bead.tsx`、`src/components/Abacus/Column.tsx`

**問題：** `tabIndex` がなくキーボードフォーカス不可、`onKeyDown` がなくEnter/Spaceで操作不可、`aria-label` がなくスクリーンリーダーが「ボタン」としか読まない。

**修正方針：**

`BeadProps` に `label` を追加：
```typescript
interface BeadProps {
  isActive: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  type: 'heaven' | 'earth';
  label: string; // 追加
}
```

`Bead.tsx` に追加する属性：
- `tabIndex={0}`
- `aria-label={label}`
- `onKeyDown`: Enter（13）またはSpace（32）で `onClick()` を呼ぶ

`Column.tsx` からの `label` 生成例：
- 天珠：`「${digitName}の位 天珠」`
- 地珠：`「${digitName}の位 地珠${beadIndex + 1}番目」`

---

### 5. `onChange` 無限ループ対策（Important #5）

**対象：** `src/components/Abacus/Abacus.tsx`

**問題：** `onChange` が `useCallback` で安定化されていない関数として渡された場合、`useEffect` の依存配列に含まれているため無限ループになる可能性がある。

**修正方針：** `useEffect` 内で `onChange` を直接参照するのではなく、`useRef` に退避して依存配列から除外する。

```typescript
const onChangeRef = useRef(onChange);
useEffect(() => { onChangeRef.current = onChange; });

useEffect(() => {
  onChangeRef.current?.(value);
}, [value]); // onChange を依存配列から除外
```

---

### 6. `Button` に `type="button"` 追加（Important #7）

**対象：** `src/components/common/Button.tsx`

**問題：** `<button>` のデフォルト `type` が `"submit"` のため、`<form>` 内で意図しないフォーム送信が起きる可能性がある。

**修正方針：** `<button type="button" ...>` を明示的に指定する（1行修正）。

---

### 6. `storage.ts` の扱い（Minor #8）

**対象：** `src/utils/storage.ts`

**問題：** アプリ内のどこからも呼ばれていないデッドコード。

**修正方針：** `dev-guidelines.md` に「将来は storage.ts 経由でアクセス」と明記されているため、削除せずに先頭に以下のコメントを追記する：

```typescript
// 将来の学習履歴機能で使用予定。直接 localStorage を操作しないこと
```

---

### 7. PWA / Service Worker 実装（Minor #9）

**対象：** `public/manifest.json`（新規）、`public/sw.js`（新規）、`index.html`

**問題：** 要件に「オフライン動作必須」とあるが、manifest・Service Worker が未実装。外部ライブラリ禁止のため手動実装する。

**manifest.json の定義：**
- `name`：「そろばん学習アプリ」
- `short_name`：「そろばん」
- `display`：`standalone`
- `start_url`：`/`
- `background_color` / `theme_color`：アプリカラーに合わせる

**sw.js のキャッシュ戦略：**
- Cache First戦略を採用
- `install` イベント：HTML・CSS・JS・アセットを事前キャッシュ
- `fetch` イベント：キャッシュ優先、なければネットワークフォールバック
- キャッシュバージョン管理により古いキャッシュを `activate` 時に削除

**index.html への追加：**
- `<link rel="manifest" href="/manifest.json">`
- SW登録スクリプト（`navigator.serviceWorker.register('/sw.js')`）

---

### 8. タイマー精度改善（Minor #10）

**対象：** `src/hooks/useTimer.ts`

**問題：** `setInterval` は±数十msの誤差が蓄積し、長時間では数秒のずれが生じる。

**修正方針：** `useReducer` 移行（修正#2）と同時に実施する。

- `startedAt: number | null` を状態に追加
- `START` アクション時に `startedAt: Date.now()` を記録
- `TICK` アクション時に `remaining = total - Math.floor((Date.now() - startedAt) / 1000)` で計算
- `setInterval` のコールバックは `dispatch({ type: 'TICK' })` のみにする

---

### 9. コンポーネントテスト追加（Minor #11）

**対象：** 新規テストファイル4件

**テスト対象と内容：**

`Bead.test.tsx`：
- クリックで `onClick` が呼ばれる
- Enter・Spaceキーで `onClick` が呼ばれる
- `aria-label` が正しく設定される
- `aria-pressed` が `isActive` と一致する
- `tabIndex={0}` が設定される

`Column.test.tsx`：
- 地珠をクリックしたとき連動して複数珠が変化する（連動ロジックの表示確認）
- ハイライトが正しく表示される

`Abacus.test.tsx`：
- `animationStep` が渡されたとき `applySnapshot` が呼ばれる
- `animationStep` が null のとき `resetAbacus` が呼ばれる
- `onChange` が値変化時に呼ばれる

`Button.test.tsx`：
- クリックで `onClick` が呼ばれる
- `disabled` のときクリックしても `onClick` が呼ばれない
- `type="button"` が設定される
- `variant` に応じたクラスが付く

---

### 10. CSS変数によるサイズ共通化（Minor #12）

**対象：** `src/index.css`、`src/components/Abacus/Column.module.css`

**問題：** 珠幅と桁ラベル幅がハードコードで対応しており、サイズ変更時にずれる。

**修正方針：**

`src/index.css` の `:root` に追加：
```css
:root {
  --bead-width: 56px;
  --column-gap: 4px;
}
```

`Column.module.css` の `.digitLabel` などで `var(--bead-width)` を使用する。

---

## テスト戦略

- 既存テスト27件は全て引き続き通過させる
- 新規テストは `@testing-library/react` を使用（既存テスト環境に合わせる）
- `useTimer` の `useReducer` 移行後も、既存の `useTimer.test.ts` がそのまま通ることを確認する

---

## 実装順序（推奨）

1. `Button` type追加（1行・リスクゼロ）
2. `storage.ts` コメント追記
3. CSS変数追加
4. 地珠の連動トグルロジック修正
5. チュートリアルリセット修正・`onChange` 無限ループ対策
6. `Bead` キーボード対応・`Column` label追加
7. `useTimer` useReducer移行 + 精度改善
8. PWA / Service Worker実装
9. コンポーネントテスト追加
