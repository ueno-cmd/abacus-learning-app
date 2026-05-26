# UIリニューアル「漆と金箔」実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** アプリ全体のUIを「漆と金箔」コンセプト（漆器・蒔絵・和紙モチーフ）に全面リニューアルし、豊かなアニメーションと木目調の珠を持つ格調高い和風デザインに変える。

**Architecture:** CSS変数を `index.css` の `:root` に集約し、各コンポーネントの `.module.css` をそれぞれ上書きする。ページ遷移アニメーションは `App.tsx` にトランジション用クラス切り替えロジックを追加し、CSSのみで実現する。外部UIライブラリは使用しない。

**Tech Stack:** React + TypeScript + CSS Modules + Vite。Google Fonts（Shippori Mincho、Noto Serif JP）を `index.html` で読み込む。

---

## ファイル変更マップ

| ファイル | 変更種別 | 内容 |
|---|---|---|
| `index.html` | 変更 | Google Fonts `<link>` タグ追加、`theme-color` 更新 |
| `src/index.css` | 変更 | CSS変数全面更新、グローバル背景・グレイン効果追加 |
| `src/App.module.css` | 変更 | ページ遷移アニメーション追加 |
| `src/App.tsx` | 変更 | トランジション用クラス切り替えロジック追加 |
| `src/pages/TopPage/TopPage.module.css` | 変更 | 漆黒背景・金箔カード・入場アニメーション |
| `src/pages/TutorialPage/TutorialPage.module.css` | 変更 | グリッド2×2・進捗バー・金枠パネル |
| `src/pages/TutorialPage/TutorialStep.module.css` | 変更 | 和紙風パネル・ナビゲーションボタン |
| `src/pages/FreePracticePage/FreePracticePage.module.css` | 変更 | 背景・ヘッダー統一スタイル |
| `src/pages/TimerPracticePage/TimerPracticePage.module.css` | 変更 | 背景・ヘッダー統一スタイル |
| `src/components/Abacus/Abacus.module.css` | 変更 | 木目フレーム・金色梁・値表示 |
| `src/components/Abacus/Bead.module.css` | 変更 | 漆塗り質感・バウンスアニメーション |
| `src/components/Abacus/Column.module.css` | 変更 | 軸色・梁色を金系に更新 |
| `src/components/common/Button.module.css` | 変更 | 朱色primary・金アウトラインsecondary |
| `src/components/Timer/Timer.module.css` | 変更 | 明朝体数字・朱色パルス・金枠パネル |
| `src/components/Timer/TimerInput.module.css` | 変更 | 金枠フォーム・フォーカス金グロー |

---

## Task 1: Google Fontsとグローバル変数の設定

**Files:**
- Modify: `index.html`
- Modify: `src/index.css`

- [ ] **Step 1: `index.html` に Google Fonts を追加し、`theme-color` を漆黒に更新する**

`index.html` の `<head>` を以下に変更する：

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.json" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#1a0e05" />
    <title>そろばん学習アプリ</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@400;700&family=Shippori+Mincho:wght@400;700&family=Noto+Sans+JP:wght@400;600;700&display=swap" rel="stylesheet" />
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

- [ ] **Step 2: `src/index.css` を全面更新してCSS変数とグローバル背景を設定する**

`src/index.css` を以下に置き換える：

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
}

:root {
  /* ベースカラー */
  --color-bg:          #1a0e05;
  --color-surface:     #2d1a0a;
  --color-surface-2:   #3d2510;

  /* アクセントカラー */
  --color-gold:        #c9a84c;
  --color-gold-light:  #e8c97a;
  --color-vermilion:   #c0392b;
  --color-vermilion-dark: #8b1a1a;
  --color-cream:       #f5edd8;
  --color-muted:       #9a8870;

  /* ボーダー */
  --color-border:      #5a3a1a;
  --color-border-gold: rgba(201, 168, 76, 0.4);

  /* そろばん珠 */
  --bead-width:    56px;
  --bead-width-sm: 48px;
  --column-gap:    4px;

  /* フォント */
  --font-mincho:   'Shippori Mincho', 'Noto Serif JP', serif;
  --font-mincho-b: 'Shippori Mincho B1', 'Noto Serif JP', serif;
  --font-sans:     'Noto Sans JP', 'Hiragino Sans', sans-serif;
}

body {
  font-family: var(--font-sans);
  background-color: var(--color-bg);
  color: var(--color-cream);
  min-height: 100vh;
  /* 和紙グレイン効果 */
  background-image:
    radial-gradient(ellipse at 0% 0%, rgba(201, 168, 76, 0.08) 0%, transparent 50%),
    radial-gradient(ellipse at 100% 100%, rgba(201, 168, 76, 0.06) 0%, transparent 50%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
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

- [ ] **Step 3: 開発サーバーを起動して背景色が漆黒になっていることを目視確認する**

```bash
cd /mnt/storage/projects/abacus-learning-app && npm run dev
```

ブラウザで `http://localhost:5173` を開き、背景が `#1a0e05` の漆黒になっていることを確認する。フォント読み込みエラーがないことをコンソールで確認する。

- [ ] **Step 4: コミットする**

```bash
git add index.html src/index.css
git commit -m "style: CSS変数・Google Fonts・漆黒背景を設定する"
```

---

## Task 2: トップページのスタイル

**Files:**
- Modify: `src/pages/TopPage/TopPage.module.css`

- [ ] **Step 1: `TopPage.module.css` を全面更新する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4rem 1.5rem 3rem;
  gap: 3rem;
}

.header {
  text-align: center;
  animation: titleReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes titleReveal {
  from {
    clip-path: inset(0 100% 0 0);
    opacity: 0;
  }
  to {
    clip-path: inset(0 0% 0 0);
    opacity: 1;
  }
}

.title {
  font-family: var(--font-mincho);
  font-size: 3.5rem;
  font-weight: 700;
  color: var(--color-gold);
  letter-spacing: 0.15em;
  text-shadow: 0 2px 20px rgba(201, 168, 76, 0.3);
}

.subtitle {
  font-family: var(--font-mincho);
  font-size: 1rem;
  color: var(--color-muted);
  margin-top: 0.75rem;
  letter-spacing: 0.1em;
}

.modeList {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
  max-width: 520px;
}

.modeCard {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 1.5rem 1.75rem 1.5rem 2rem;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-gold);
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
  position: relative;
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.15s;
  opacity: 0;
  animation: cardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.modeCard:nth-child(1) { animation-delay: 0ms; }
.modeCard:nth-child(2) { animation-delay: 150ms; }
.modeCard:nth-child(3) { animation-delay: 300ms; }

@keyframes cardEnter {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 左端の朱色縦線 */
.modeCard::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 3px;
  height: 0;
  background-color: var(--color-vermilion);
  transition: height 0.2s ease;
}

.modeCard:hover::before {
  height: 100%;
}

.modeCard:hover {
  border-color: var(--color-gold);
  box-shadow: 0 4px 24px rgba(201, 168, 76, 0.2);
  transform: translateY(-2px);
}

.modeCard:active {
  transform: translateY(0);
}

.modeEmoji {
  font-size: 1.75rem;
  margin-bottom: 0.75rem;
}

.modeLabel {
  font-family: var(--font-mincho);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--color-gold);
  letter-spacing: 0.05em;
}

.modeDescription {
  font-size: 0.875rem;
  color: var(--color-muted);
  margin-top: 0.375rem;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .title {
    font-size: 2.5rem;
  }
  .modeList {
    max-width: 100%;
  }
}
```

- [ ] **Step 2: ブラウザでトップページを目視確認する**

- 背景が漆黒
- タイトル「そろばん練習」が金色・明朝体で墨が広がるようにアニメーション表示される
- モードカードが0ms / 150ms / 300ms のディレイで順にフェードイン
- カードにホバーすると左端の朱線が伸び、金枠がグローする

- [ ] **Step 3: コミットする**

```bash
git add src/pages/TopPage/TopPage.module.css
git commit -m "style: トップページを漆と金箔デザインに更新する"
```

---

## Task 3: 共通ボタンのスタイル

**Files:**
- Modify: `src/components/common/Button.module.css`

- [ ] **Step 1: `Button.module.css` を全面更新する**

```css
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  border-radius: 3px;
  font-size: 1rem;
  font-weight: 600;
  font-family: var(--font-sans);
  letter-spacing: 0.05em;
  transition: background-color 0.15s, transform 0.1s, box-shadow 0.15s, color 0.15s;
  min-height: 44px;
  min-width: 44px;
  cursor: pointer;
}

.button:active:not(:disabled) {
  transform: scale(0.97);
}

.button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* 朱色：主要アクション（次へ・スタート） */
.primary {
  background-color: var(--color-vermilion);
  color: var(--color-cream);
  border: 1px solid var(--color-vermilion);
}

.primary:hover:not(:disabled) {
  background-color: var(--color-vermilion-dark);
  box-shadow: 0 4px 16px rgba(192, 57, 43, 0.4);
  transform: translateY(-2px);
}

/* 金アウトライン：戻る・前へ */
.secondary {
  background-color: transparent;
  color: var(--color-gold);
  border: 1px solid var(--color-border-gold);
}

.secondary:hover:not(:disabled) {
  border-color: var(--color-gold);
  background-color: rgba(201, 168, 76, 0.08);
  box-shadow: 0 0 12px rgba(201, 168, 76, 0.2);
  transform: translateY(-2px);
}

/* 危険操作 */
.danger {
  background-color: #7a1a1a;
  color: var(--color-cream);
  border: 1px solid #9a2a2a;
}

.danger:hover:not(:disabled) {
  background-color: #5a0a0a;
  box-shadow: 0 4px 16px rgba(122, 26, 26, 0.4);
  transform: translateY(-2px);
}

.fullWidth {
  width: 100%;
}
```

- [ ] **Step 2: ブラウザでトップページのカードをクリックして各ページに遷移し、ボタンの見た目を確認する**

- 戻るボタン：金色アウトライン
- 「次へ」ボタン（チュートリアル）：朱色

- [ ] **Step 3: コミットする**

```bash
git add src/components/common/Button.module.css
git commit -m "style: Buttonコンポーネントを朱色・金アウトラインデザインに更新する"
```

---

## Task 4: 共通ヘッダースタイルの共有（各ページ）

**Files:**
- Modify: `src/pages/FreePracticePage/FreePracticePage.module.css`
- Modify: `src/pages/TimerPracticePage/TimerPracticePage.module.css`
- Modify: `src/pages/TutorialPage/TutorialPage.module.css`

- [ ] **Step 1: `FreePracticePage.module.css` を全面更新する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  gap: 2rem;
  animation: pageEnter 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes pageEnter {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.header {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--color-border-gold);
}

.title {
  font-family: var(--font-mincho);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-gold);
  letter-spacing: 0.1em;
}

.main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.description {
  font-size: 0.9rem;
  color: var(--color-muted);
  letter-spacing: 0.05em;
}
```

- [ ] **Step 2: `TimerPracticePage.module.css` を全面更新する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  gap: 2rem;
  animation: pageEnter 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes pageEnter {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.header {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--color-border-gold);
}

.title {
  font-family: var(--font-mincho);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-gold);
  letter-spacing: 0.1em;
}

.main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3rem;
}

@media (min-width: 900px) {
  .main {
    flex-direction: row;
    align-items: flex-start;
    justify-content: center;
    gap: 4rem;
  }
}

.timerSection,
.abacusSection {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.sectionTitle {
  font-family: var(--font-mincho);
  font-size: 1.125rem;
  color: var(--color-gold);
  letter-spacing: 0.1em;
  border-bottom: 1px solid var(--color-border-gold);
  padding-bottom: 0.5rem;
  width: 100%;
  text-align: center;
}

.hint {
  font-size: 0.875rem;
  color: var(--color-muted);
}
```

- [ ] **Step 3: `TutorialPage.module.css` を全面更新する**

```css
.wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  gap: 1.5rem;
  animation: pageEnter 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes pageEnter {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.header {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--color-border-gold);
}

.title {
  font-family: var(--font-mincho);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-gold);
  letter-spacing: 0.1em;
}

.chapterList {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
  padding: 1rem;
  max-width: 640px;
  margin: 0 auto;
  width: 100%;
}

.lead {
  grid-column: 1 / -1;
  font-family: var(--font-mincho);
  font-size: 1rem;
  color: var(--color-muted);
  text-align: center;
  letter-spacing: 0.08em;
}

.chapterCard {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 1.25rem 1.5rem;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-gold);
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.15s;
  min-height: 44px;
}

.chapterCard::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 3px;
  height: 0;
  background-color: var(--color-vermilion);
  transition: height 0.2s ease;
}

.chapterCard:hover::before {
  height: 100%;
}

.chapterCard:hover {
  border-color: var(--color-gold);
  box-shadow: 0 4px 20px rgba(201, 168, 76, 0.15);
  transform: translateY(-2px);
}

.chapterLabel {
  font-family: var(--font-mincho);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-gold);
}

.chapterCount {
  font-size: 0.8rem;
  color: var(--color-muted);
  margin-top: 0.25rem;
}

.stepArea {
  flex: 1;
}

@media (max-width: 600px) {
  .chapterList {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 4: ブラウザで各ページに遷移してヘッダーと金横線を確認する**

- 自由練習・タイマー練習・チュートリアルの各ページで金色タイトルと金横線が表示される
- チュートリアルの演算選択が2×2グリッドになっている

- [ ] **Step 5: コミットする**

```bash
git add src/pages/FreePracticePage/FreePracticePage.module.css \
        src/pages/TimerPracticePage/TimerPracticePage.module.css \
        src/pages/TutorialPage/TutorialPage.module.css
git commit -m "style: 各ページのヘッダーと背景を漆黒・金箔デザインに統一する"
```

---

## Task 5: チュートリアルステップのスタイル

**Files:**
- Modify: `src/pages/TutorialPage/TutorialStep.module.css`

- [ ] **Step 1: `TutorialStep.module.css` を全面更新する**

```css
.wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 1rem;
}

/* 進捗バー */
.progressBar {
  width: 100%;
  max-width: 560px;
  height: 3px;
  background-color: var(--color-surface-2);
  border-radius: 2px;
  overflow: hidden;
}

.progressFill {
  height: 100%;
  background-color: var(--color-gold);
  border-radius: 2px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.progress {
  font-size: 0.8rem;
  color: var(--color-muted);
  align-self: flex-end;
  letter-spacing: 0.05em;
}

.title {
  font-family: var(--font-mincho);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--color-gold);
  text-align: center;
  letter-spacing: 0.08em;
}

/* 和紙風説明パネル */
.description {
  font-size: 1rem;
  color: var(--color-cream);
  line-height: 1.85;
  text-align: center;
  max-width: 480px;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-gold);
  border-radius: 4px;
  padding: 1.25rem 1.75rem;
}

.abacusArea {
  margin: 0.5rem 0;
}

.navigation {
  display: flex;
  gap: 1.25rem;
  margin-top: 0.5rem;
}
```

- [ ] **Step 2: `TutorialStep.tsx` に進捗バーのJSXを追加する**

現在の `TutorialStep.tsx` の `progress` 表示部分を進捗バー付きに変更する。`src/pages/TutorialPage/TutorialStep.tsx` を開き、JSXの `<div className={styles.progress}>` の前に以下を追加する：

```tsx
<div className={styles.progressBar}>
  <div
    className={styles.progressFill}
    style={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
  />
</div>
```

- [ ] **Step 3: ブラウザでチュートリアルに入り、ステップを進めて進捗バーが金色で伸びることを確認する**

- 説明文が和紙風パネル（漆黒地・金枠）に表示される
- 進捗バーが金色でアニメーションしながら伸びる

- [ ] **Step 4: コミットする**

```bash
git add src/pages/TutorialPage/TutorialStep.module.css \
        src/pages/TutorialPage/TutorialStep.tsx
git commit -m "style: チュートリアルステップに金色進捗バーと和紙風パネルを追加する"
```

---

## Task 6: そろばんフレーム・梁のスタイル

**Files:**
- Modify: `src/components/Abacus/Abacus.module.css`
- Modify: `src/components/Abacus/Column.module.css`

- [ ] **Step 1: `Abacus.module.css` を全面更新する**

```css
.wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

/* 木目調フレーム */
.frame {
  display: flex;
  flex-direction: row;
  background: linear-gradient(160deg, #6b3a1f 0%, #8b5a2b 40%, #6b3a1f 70%, #7a4520 100%);
  border: 3px solid #4a2a10;
  border-radius: 6px;
  padding: 14px 10px;
  gap: 0;
  box-shadow:
    0 6px 24px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(201, 168, 76, 0.2),
    inset 0 -1px 0 rgba(0, 0, 0, 0.3);
  position: relative;
}

/* フレーム上下端の金線装飾 */
.frame::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 8px;
  right: 8px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(201, 168, 76, 0.4), transparent);
}

.digitLabels {
  display: flex;
  flex-direction: row;
  gap: 0;
}

.digitLabel {
  width: var(--bead-width);
  text-align: center;
  font-family: var(--font-mincho);
  font-size: 0.75rem;
  color: var(--color-muted);
  letter-spacing: 0.05em;
}

.valueDisplay {
  font-size: 1.125rem;
  color: var(--color-cream);
}

.valueLabel {
  font-weight: 400;
  color: var(--color-muted);
}

.value {
  font-family: var(--font-mincho-b);
  font-size: 1.75rem;
  color: var(--color-gold);
  text-shadow: 0 0 20px rgba(201, 168, 76, 0.4);
}

.resetArea {
  margin-top: 4px;
}

.resetButton {
  padding: 0.5rem 1.25rem;
  background-color: transparent;
  border: 1px solid var(--color-border-gold);
  border-radius: 3px;
  font-size: 0.875rem;
  color: var(--color-muted);
  cursor: pointer;
  min-height: 44px;
  transition: border-color 0.15s, color 0.15s;
}

.resetButton:hover {
  border-color: var(--color-gold);
  color: var(--color-gold);
}

@media (max-width: 480px) {
  .frame {
    padding: 10px 6px;
  }

  .digitLabel {
    width: var(--bead-width-sm);
    font-size: 0.65rem;
  }
}
```

- [ ] **Step 2: `Column.module.css` を全面更新する（軸・梁を金系に）**

```css
.column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0 6px;
  position: relative;
}

/* 縦軸：金色の細棒 */
.column::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 3px;
  background: linear-gradient(180deg, #a07830, #c9a84c, #a07830);
  transform: translateX(-50%);
  z-index: 0;
  border-radius: 2px;
}

.heavenArea {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 4px;
  position: relative;
  z-index: 1;
}

/* 梁：金色の横棒 */
.beam {
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #8b6020, var(--color-gold), #8b6020);
  border-radius: 2px;
  position: relative;
  z-index: 1;
  box-shadow: 0 0 8px rgba(201, 168, 76, 0.4);
}

.earthArea {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding-top: 4px;
  position: relative;
  z-index: 1;
}
```

- [ ] **Step 3: ブラウザで自由練習ページを開き、そろばんフレームを確認する**

- フレームが木目調グラデーション（茶色系）になっている
- 梁が金色に光っている
- 縦軸が金色の細棒になっている
- 値表示が金色の明朝体数字になっている

- [ ] **Step 4: コミットする**

```bash
git add src/components/Abacus/Abacus.module.css \
        src/components/Abacus/Column.module.css
git commit -m "style: そろばんフレームを木目調・金色梁デザインに更新する"
```

---

## Task 7: そろばん珠（ビーズ）のスタイル

**Files:**
- Modify: `src/components/Abacus/Bead.module.css`

- [ ] **Step 1: `Bead.module.css` を全面更新する**

```css
.bead {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.15s ease;
  position: relative;
  z-index: 2;
}

@media (prefers-reduced-motion: reduce) {
  .bead {
    transition: none;
  }
}

/* 天珠：朱漆 */
.heaven {
  background: radial-gradient(circle at 32% 30%, #e85545, #c0392b 50%, #8b1a1a);
  border: 2px solid #6a1010;
  box-shadow:
    inset 0 2px 4px rgba(255, 120, 100, 0.4),
    inset 0 -2px 4px rgba(0, 0, 0, 0.4);
}

/* 地珠：黒漆 */
.earth {
  background: radial-gradient(circle at 32% 30%, #5a3520, #3a2010 50%, #1a0a00);
  border: 2px solid #c9a84c;
  box-shadow:
    inset 0 2px 4px rgba(255, 200, 100, 0.15),
    inset 0 -2px 4px rgba(0, 0, 0, 0.5);
}

/* アクティブ状態（梁に寄っている） */
.active {
  box-shadow:
    inset 0 2px 4px rgba(255, 200, 100, 0.15),
    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
    0 3px 10px rgba(0, 0, 0, 0.4);
}

.heaven.active {
  box-shadow:
    inset 0 2px 4px rgba(255, 120, 100, 0.4),
    inset 0 -2px 4px rgba(0, 0, 0, 0.4),
    0 3px 10px rgba(192, 57, 43, 0.3);
}

/* 非アクティブ状態（梁から離れている） */
.inactive {
  opacity: 0.55;
}

/* クリック時バウンス */
.bead:active {
  transform: scale(1.15);
}

/* チュートリアルハイライト：金色グロー */
.highlighted {
  box-shadow:
    0 0 14px 5px rgba(201, 168, 76, 0.8),
    inset 0 2px 4px rgba(255, 200, 100, 0.3);
  animation: goldPulse 0.8s ease-in-out infinite alternate;
}

@keyframes goldPulse {
  from {
    box-shadow:
      0 0 8px 3px rgba(201, 168, 76, 0.6),
      inset 0 2px 4px rgba(255, 200, 100, 0.2);
  }
  to {
    box-shadow:
      0 0 20px 8px rgba(201, 168, 76, 1),
      inset 0 2px 4px rgba(255, 200, 100, 0.4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .highlighted {
    animation: none;
    outline: 3px solid var(--color-gold);
  }
}

@media (max-width: 480px) {
  .bead {
    width: 40px;
    height: 40px;
  }
}
```

- [ ] **Step 2: ブラウザで自由練習ページを開き、珠の見た目を確認する**

- 天珠が朱漆色（赤系）、地珠が黒漆＋金縁になっている
- 珠をクリックするとバウンス（scale）アニメーションが起きる
- 非アクティブの珠は半透明になっている

- [ ] **Step 3: チュートリアルで珠がハイライトされるとき、金色グローが点滅することを確認する**

- [ ] **Step 4: コミットする**

```bash
git add src/components/Abacus/Bead.module.css
git commit -m "style: そろばん珠を漆塗り質感・金色グローに更新する"
```

---

## Task 8: タイマーコンポーネントのスタイル

**Files:**
- Modify: `src/components/Timer/Timer.module.css`
- Modify: `src/components/Timer/TimerInput.module.css`

- [ ] **Step 1: `Timer.module.css` を全面更新する**

```css
.wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

/* タイマー表示パネル */
.display {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-gold);
  border-radius: 4px;
  padding: 16px 32px;
  min-width: 220px;
  text-align: center;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.3);
}

.time {
  font-family: var(--font-mincho-b);
  font-size: 2.75rem;
  font-weight: 700;
  color: var(--color-gold);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.08em;
  text-shadow: 0 0 20px rgba(201, 168, 76, 0.3);
  transition: color 0.3s ease;
  /* 毎秒の微細スケール変化はJSで付与するためここには定義しない */
}

/* 残り10秒以下：朱色パルス */
.finished {
  color: var(--color-vermilion);
  text-shadow: 0 0 20px rgba(192, 57, 43, 0.5);
  animation: vermilionPulse 1s ease-in-out infinite alternate;
}

@keyframes vermilionPulse {
  from { opacity: 1; }
  to   { opacity: 0.4; }
}

@media (prefers-reduced-motion: reduce) {
  .finished {
    animation: none;
  }
}

/* 時間切れアラート */
.alert {
  background-color: rgba(192, 57, 43, 0.15);
  border: 1px solid var(--color-vermilion);
  border-radius: 4px;
  padding: 12px 24px;
  font-family: var(--font-mincho);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-vermilion);
  letter-spacing: 0.1em;
}

.controls {
  display: flex;
  gap: 12px;
}
```

- [ ] **Step 2: `TimerInput.module.css` を全面更新する**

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
  width: 68px;
  padding: 0.5rem;
  font-family: var(--font-mincho-b);
  font-size: 1.375rem;
  text-align: center;
  background-color: var(--color-surface);
  color: var(--color-cream);
  border: 1px solid var(--color-border-gold);
  border-radius: 3px;
  min-height: 44px;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.input:focus {
  outline: none;
  border-color: var(--color-gold);
  box-shadow: 0 0 12px rgba(201, 168, 76, 0.25);
}

.input:disabled {
  background-color: var(--color-bg);
  color: var(--color-muted);
  opacity: 0.6;
}

.unit {
  font-size: 0.75rem;
  color: var(--color-muted);
  letter-spacing: 0.05em;
}

.separator {
  font-family: var(--font-mincho-b);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-gold);
  padding-bottom: 16px;
}
```

- [ ] **Step 3: ブラウザでタイマー練習ページを開き、タイマーの見た目を確認する**

- タイマー数字が金色の明朝体で表示される
- タイマー入力フォームが金枠になっている
- フォーカス時に金グローが出る

- [ ] **Step 4: タイマーを5秒に設定してカウントダウンし、終了時に朱色パルスが出ることを確認する**

- [ ] **Step 5: コミットする**

```bash
git add src/components/Timer/Timer.module.css \
        src/components/Timer/TimerInput.module.css
git commit -m "style: タイマーを金色明朝体・朱色アラートデザインに更新する"
```

---

## Task 9: App全体のページ遷移アニメーション

**Files:**
- Modify: `src/App.module.css`
- Modify: `src/App.tsx`

> 注意：各ページに個別の `pageEnter` アニメーションをすでに定義しているため、App レベルでは max-width のみ担当する。ページコンポーネント自身がアニメーションを持つ設計。

- [ ] **Step 1: `App.module.css` を更新する**

```css
.app {
  max-width: 900px;
  margin: 0 auto;
  padding: 0;
}

@media (max-width: 480px) {
  .app {
    padding: 0;
  }
}
```

- [ ] **Step 2: ブラウザでモード切替を繰り返し、ページがフェードイン＋スライドで出現することを確認する**

- トップ → 自由練習：下からスライドイン
- 自由練習 → トップ：同様

- [ ] **Step 3: 全ページを一通り操作して表示崩れがないか確認する**

- トップページ
- チュートリアル（演算選択 → たし算ステップ → 前後移動）
- 自由練習（珠操作・リセット）
- タイマー練習（タイマー設定 → スタート → リセット）

- [ ] **Step 4: コミットする**

```bash
git add src/App.module.css
git commit -m "style: Appのmax-widthを900pxに調整してレイアウトを最適化する"
```

---

## Task 10: 最終確認とビルド検証

**Files:**（変更なし・検証のみ）

- [ ] **Step 1: テストを実行して既存テストが全て通ることを確認する**

```bash
cd /mnt/storage/projects/abacus-learning-app && npm test -- --run
```

期待結果：全テスト PASS（スタイル変更はロジックに影響しないため）

- [ ] **Step 2: TypeScript型チェックを実行する**

```bash
npm run build 2>&1 | head -30
```

期待結果：エラーなし（警告は許容）

- [ ] **Step 3: ブラウザで最終的な全ページ確認**

チェックリスト：
- [ ] トップページ：タイトルが墨広がりアニメーション、カードが順次フェードイン
- [ ] トップページ：カードホバーで左朱線が伸び、金枠グローする
- [ ] チュートリアル：演算選択が2×2グリッド
- [ ] チュートリアル：ステップの進捗バーが金色で伸びる
- [ ] チュートリアル：説明文が和紙風パネル（漆黒地・金枠）
- [ ] チュートリアル：ハイライト珠が金色グローでパルス
- [ ] 自由練習：フレームが木目調、梁が金色
- [ ] 自由練習：天珠が朱漆色、地珠が黒漆＋金縁
- [ ] 自由練習：珠クリックでバウンスアニメーション
- [ ] 自由練習：値表示が金色明朝体数字
- [ ] タイマー練習：タイマー数字が金色明朝体
- [ ] タイマー練習：入力フォームが金枠、フォーカスでグロー
- [ ] タイマー練習：終了時に朱色パルス

- [ ] **Step 4: 最終コミットを作成する**

```bash
git add -A
git commit -m "style: UIリニューアル「漆と金箔」全実装完了"
```
