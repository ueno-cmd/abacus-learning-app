# UIリニューアル設計書：「漆と金箔」

作成日：2026-05-26

---

## 概要

そろばん練習アプリのUI全体を「漆と金箔」コンセプトでリニューアルする。
日本の伝統工芸（漆器・蒔絵・和紙）をモチーフにした、格調高く品のある和風デザイン。
対象：アプリ全体（トップページ・チュートリアル・自由練習・タイマー練習）

---

## デザイン方針

- **世界観**：漆器・蒔絵・和紙をモチーフにした格調高い和風
- **主なユーザー**：PC利用（先生・保護者・小学生）
- **珠のビジュアル**：木目調・漆塗り質感のリアル表現
- **アニメーション**：豊か（ページ遷移・珠・マイクロインタラクション全般）

---

## セクション1：カラーシステム・タイポグラフィ

### CSS変数（`:root`）

```css
/* ベースカラー */
--color-bg:        #1a0e05;   /* 漆黒：背景 */
--color-surface:   #2d1a0a;   /* 深い木目色：カード・パネル */
--color-surface-2: #3d2510;   /* やや明るい木目：ホバー・アクセント面 */

/* アクセントカラー */
--color-gold:      #c9a84c;   /* 金箔：見出し・枠線・強調 */
--color-gold-light:#e8c97a;   /* 薄金：ホバー時 */
--color-vermilion: #c0392b;   /* 朱：天珠・CTAボタン・エラー */
--color-cream:     #f5edd8;   /* 和紙白：本文テキスト */
--color-muted:     #9a8870;   /* くすみベージュ：補足テキスト */

/* ボーダー */
--color-border:    #5a3a1a;   /* 木枠色 */
--color-border-gold: rgba(201,168,76,0.4); /* 金の細線 */
```

### フォント

| 用途 | フォント |
|---|---|
| 見出し（h1, h2） | `'Shippori Mincho', 'Noto Serif JP', serif` |
| 本文・UI | `'Noto Sans JP', sans-serif` |
| 数字（タイマー・値表示） | `'Shippori Mincho B1', serif` |

Google Fonts を `index.html` の `<head>` に `<link>` タグで読み込む（`display=swap`）。

---

## セクション2：レイアウト・各ページ設計

### グローバル背景

- `#1a0e05` の漆黒ベースにSVGノイズフィルターで和紙テクスチャ風グレイン効果
- 画面四隅に薄い金色グラデーション光（`radial-gradient` を `::before` で重ねる）
- 細い金線（`1px solid var(--color-border-gold)`）で区切りを表現

### トップページ

- 中央に大きく「そろばん練習」（Shippori Mincho、金色、約3.5rem）
- 副題「珠を動かして、算術を学ぼう」（クリーム色、小さめ明朝体）
- 3つのモードカードを縦並び（max-width: 520px）
  - カード背景：`--color-surface`、金の細枠ボーダー
  - 左端に朱色の縦線アクセント
  - ホバーで金枠が光る（`box-shadow` + `border-color` トランジション）
  - カード入場アニメーション：上から順にフェードイン（`animation-delay` でずらし）
- ページロード時にタイトルが墨が広がるように出現（`clip-path` アニメーション）

### 共通ヘッダー（各ページ上部）

- 戻るボタン：金色アウトライン、`←` 矢印
- ページタイトル：Shippori Mincho 金色
- 薄い金横線でコンテンツと区切る

### そろばんコンポーネント

- フレーム：木目調グラデーション（`#6b3a1f` → `#8b5a2b`）、`border-radius: 6px`
- 梁（中央の仕切り）：金色の横棒（`height: 4px`、`background: var(--color-gold)`）
- 天珠：朱漆（`#c0392b` → `#8b1a1a`）のラジアルグラデーション + 光沢ハイライト
- 地珠：黒漆（`#3a2010` → `#1a0a00`）+ 金色エッジ
- 珠クリック時：弾むアニメーション（`cubic-bezier(0.34, 1.56, 0.64, 1)` バウンス）
- アクティブ状態：珠に金色の `box-shadow` グロー

### チュートリアルページ

- 演算選択カード4枚：グリッド2×2（PC）
- ステップ表示：上部に進捗バー（金色で塗られていく）
- 説明文エリア：和紙風パネル（`--color-surface`、金枠）
- 「次へ」ボタン：朱色ベース、「前へ」ボタン：金アウトライン

### タイマー練習ページ

- タイマー数字：大きな Shippori Mincho B1、金色
- カウントダウン中：数字が1秒ごとに微細にスケール変化
- 残り10秒以下：朱色に変化してパルスアニメーション
- 入力フォーム：金枠ボーダー、フォーカス時に金グロー

---

## セクション3：アニメーション詳細・レスポンシブ方針

### ページ遷移アニメーション

- モード選択 → 各ページ：`translateY(40px) → translateY(0)` + `opacity: 0 → 1`（300ms）
- 戻る時：逆方向（上から下へフェードアウト）
- Reactの `useState` + CSSクラス切り替えで実装（外部ライブラリ不使用）

### 珠アニメーション

- クリック/タップ時：`transform: scale(1.15) → scale(1.0)`（`cubic-bezier(0.34, 1.56, 0.64, 1)`、150ms）
- アクティブ/非アクティブ切り替え：`translateY` で物理的に移動
- チュートリアルハイライト：金色パルス（既存実装を金色グローに変更）

### トップページ入場演出

- タイトル文字：`clip-path: inset(0 100% 0 0) → inset(0 0% 0 0)`（墨が広がる効果、600ms）
- モードカード：`animation-delay` 0ms / 150ms / 300ms で順にフェードイン + translateY

### マイクロインタラクション

- ボタンホバー：`transform: translateY(-2px)` + 金グロー強化（100ms）
- カードホバー：左端朱線が `height: 0 → 100%`（200ms）
- タイマー数字：毎秒 `scale(1.05) → scale(1.0)`（50ms）

### レスポンシブ方針（PC優先）

| ブレークポイント | 対応内容 |
|---|---|
| 1024px以上 | フルデザイン。そろばんは大きく中央配置 |
| 768px〜1023px | カード横幅を縮小、フォントサイズ微調整 |
| 480px〜767px | タブレット対応。珠サイズを `--bead-width-sm` に切り替え |
| 480px未満 | スマホ最低限対応。珠が操作できる最小サイズを維持 |

---

## 実装対象ファイル（変更範囲）

| ファイル | 変更内容 |
|---|---|
| `index.html` | Google Fonts `<link>` タグ追加 |
| `src/index.css` | CSS変数・グローバルスタイル全面更新 |
| `src/App.module.css` | ページ遷移アニメーション追加 |
| `src/App.tsx` | トランジション用クラス切り替えロジック追加 |
| `src/pages/TopPage/TopPage.module.css` | 漆黒背景・金箔カード・入場アニメーション |
| `src/pages/TutorialPage/TutorialPage.module.css` | グリッドレイアウト・進捗バー・金枠パネル |
| `src/pages/TutorialPage/TutorialStep.module.css` | 和紙風パネル・ボタンスタイル |
| `src/pages/FreePracticePage/FreePracticePage.module.css` | 背景・ヘッダー統一 |
| `src/pages/TimerPracticePage/TimerPracticePage.module.css` | タイマー数字・朱色アラート |
| `src/components/Abacus/Abacus.module.css` | フレーム木目・梁金色・値表示 |
| `src/components/Abacus/Bead.module.css` | 漆塗り質感・バウンスアニメーション |
| `src/components/common/Button.module.css` | 朱色・金アウトラインの2バリアント |
| `src/components/Timer/Timer.module.css` | 明朝体数字・パルスアニメーション |
| `src/components/Timer/TimerInput.module.css` | 金枠フォーム |
