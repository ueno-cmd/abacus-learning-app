# 開発ガイドライン

---

## 1. 技術スタック制約

### 必須
- **Vite + React + TypeScript** のみ使用する
- **CSS Modules** でスタイリングする（`*.module.css`）
- **外部ライブラリは一切使用しない**（CDN・npm含む）
- **バックエンドAPIは実装しない**
- すべての機能はブラウザのみで動作させる

### 禁止
- `styled-components`・`emotion` などのCSS-in-JSライブラリ
- `axios`・`react-query` などの通信ライブラリ
- `react-router-dom` などのルーティングライブラリ（モード切り替えはstate管理で行う）
- `lodash`・`date-fns` などのユーティリティライブラリ
- UIコンポーネントライブラリ（MUI・Ant Design等）
- IEをターゲットとしたpolyfill

---

## 2. TypeScript ルール

- `any` 型は原則使用しない。型推論が難しい場合は `unknown` を使い、型ガードで絞り込む
- コンポーネントのprops型は `interface` で定義する（`type` でも可だが統一する）
- 型定義ファイルは `src/types/` に集約し、コンポーネントやフック内にインラインで書かない
- `as` キャストは最終手段。使う場合は理由をコメントに記載する
- `strict: true` 相当の設定を維持する（`tsconfig.json` の `strict` フラグを外さない）

---

## 3. コンポーネント設計ルール

- **1ファイル1コンポーネント**を原則とする
- コンポーネントは表示責務に集中させ、ロジックはカスタムフック（`hooks/`）に切り出す
- propsのバケツリレーが3階層を超える場合は設計を見直す（ただしContext APIの使用は最小限に）
- コンポーネント名はPascalCase、ファイル名もPascalCaseで統一する（例：`Bead.tsx`）

---

## 4. フック設計ルール

- `use` プレフィックスを必ず付ける
- 1フックにつき1つの責務を持たせる
- フックはReactコンポーネントまたは他のフックからのみ呼び出す
- フックが返す値・関数名は `glossary.md` の定義に従う

---

## 5. ファイル・ディレクトリ規則

- `repo-structure.md` に定義されたディレクトリ構成に従う
- 新規ファイルを追加する際は、最も近い責務のディレクトリに配置する
- CSSファイルは対応するコンポーネントと同じディレクトリに置く（例：`Bead.tsx` と `Bead.module.css` は同階層）
- テキスト定数は `constants/tutorialContent.ts` または `constants/appConfig.ts` に集約する（コンポーネント内にハードコーディングしない）

---

## 6. スタイリングルール

- CSS Modulesを使用する（`import styles from './Foo.module.css'`）
- グローバルCSSは `src/index.css` のみとし、リセット・ベーススタイルに限定する
- クラス名はキャメルケースで書く（例：`.beadWrapper`）
- インラインスタイルは動的な値（アニメーション計算値等）にのみ使用し、静的スタイルはCSSに書く
- レスポンシブ対応は `@media` クエリで行う。ブレークポイントは `appConfig.ts` で定数化する

---

## 7. アクセシビリティ・UXルール

- クリックとタッチ操作の両方に対応する（`onClick` と `onTouchEnd` ではなく、`onClick` だけで原則対応。タッチ特有の挙動が必要な場合のみ `onPointerDown` を使う）
- 対話可能な要素には適切なrole属性またはセマンティックHTMLを使う
- タップターゲットは最低44×44pxを確保する（特にそろばんの珠）
- アニメーションは `prefers-reduced-motion` メディアクエリを考慮する

---

## 8. 将来拡張のための設計ルール

- **問題集モード向け**：`src/types/problem.ts` に `Question` 型を定義しておく。問題生成ロジックは `utils/problemGenerator.ts` に分離し、外部データを差し込めるよう関数を設計する
- **学習履歴向け**：`localStorage` へのアクセスは必ず `utils/storage.ts` 経由で行う。直接 `localStorage.setItem` をコンポーネント内に書かない
- **多言語対応向け**：UIに表示するテキストは `constants/` 配下の定数ファイルに集約する。コンポーネント内に日本語の文字列リテラルを直接書かない
- **難易度設定向け**：`generateProblem` 関数はパラメータ（桁数・演算種別等）で動作を変えられる設計にする

---

## 9. 禁止事項まとめ

| 禁止 | 代替手段 |
|---|---|
| 外部ライブラリのimport | 自前実装 |
| `any` 型 | 適切な型定義または `unknown` |
| `localStorage` の直接操作（コンポーネント内） | `utils/storage.ts` を経由する |
| UIテキストの直接ハードコーディング | `constants/` の定数を使う |
| `react-router-dom` によるルーティング | `AppMode` の state で画面切り替え |
| CSS-in-JS | CSS Modules |
| バックエンドAPIへのfetch | 不要（ブラウザのみで動作） |
| IEを対象としたコード | モダンブラウザのみ対象 |
