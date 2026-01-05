
# ランサムウェア被害リスク診断 - 基本設計書

## 1. 概要

本アプリケーションは、ユーザーが質問に回答することで、自身の組織がランサムウェアによる被害を受けるリスクを診断するWebアプリケーションである。
診断には「簡易診断」と「詳細診断」の2種類があり、詳細診断では生成AIによる具体的なアドバイスを提供する。

## 2. 技術スタック

- **フレームワーク**: Next.js (App Router)
- **言語**: TypeScript
- **UIライブラリ**: React, ShadCN/UI
- **スタイリング**: Tailwind CSS
- **状態管理**: Zustand (実質的には`use-sync-external-store`を用いたカスタムフック `useDiagnosisStore`)
- **フォーム管理**: React Hook Form, Zod
- **AI連携**: Genkit (Google Gemini)
- **チャート**: Recharts

## 3. 主要機能

### 3.1. 診断機能

ユーザーの回答に基づき、ランサムウェア被害のリスクを評価する。

#### 3.1.1. 簡易診断

- **目的**: 10問の簡単な質問で、手軽にリスクの全体像を把握する。
- **画面**: `/diagnosis` (簡易診断タブ)
- **コンポーネント**: `src/components/SimpleDiagnosisForm.tsx`
- **スコアリングロジック**: `src/lib/scoring.ts` の `calculateSimpleScore` 関数で、回答内容からリスクスコア（0-100%）を算出する。
- **結果表示**: `/result?type=simple` ページでスコアと5段階のリスクレベル、簡単なコメントを表示する。(`src/components/SimpleResult.tsx`)

#### 3.1.2. 詳細診断

- **目的**: 約36問の詳細な質問により、6つの評価軸でリスクを多角的に分析し、AIによる具体的な対策案を得る。
- **画面**: `/diagnosis` (詳細診断タブ)
- **コンポーネント**: `src/components/DetailedDiagnosisForm.tsx`
- **スコアリングロジック**: `src/lib/scoring.ts` の `calculateDetailedScores` 関数で、以下の6つの評価軸ごとに強度スコア（0-100点）を算出する。
  1.  攻撃面・侵入口 (attackSurface)
  2.  脆弱性・更新管理 (vulnerability)
  3.  認証・アカウント管理 (authentication)
  4.  バックアップ・復旧 (backup)
  5.  監視・検知 (monitoring)
  6.  組織・体制 (organization)
- **結果表示**: `/result?type=detailed` ページで、総合スコア、レーダーチャート、AIによるアドバイス、回答一覧を表示する。(`src/components/DetailedResult.tsx`)

### 3.2. AIによるアドバイス生成

- **目的**: 詳細診断の結果を基に、パーソナライズされた課題、改善点、対策案を生成AIで作成し、ユーザーに提供する。
- **AIフロー**: `src/ai/flows/detailed-diagnosis-commentary.ts`
  - **入力**: 診断結果の各評価軸スコア、特にリスクが高いと判断された回答項目、ユーザープロファイル（業種、従業員規模など）。
  - **プロンプト**: `PROMPT_TEMPLATE` に定義された形式に従い、セキュリティコンサルタントとして振る舞うようAIに指示。以下の3つのセクションを生成させる。
    1.  現状の課題と改善点
    2.  セキュリティ対策の強化案（優先度別）
    3.  おすすめの製品・サービス（カテゴリ）
  - **出力**: Markdown形式で整形された総合的なコメント。
- **UI連携**: `src/components/DetailedDiagnosisForm.tsx` でフォーム送信時にAIフローを呼び出し、結果を状態管理ストアに保存後、結果ページに遷移する。

### 3.3. 状態管理

- **目的**: 診断の回答内容や結果をページ間で引き継ぎ、ブラウザをリロードしても状態が保持されるようにする。
- **実装**: `src/hooks/use-diagnosis-store.ts`
  - Reactのカスタムフックとして実装。
  - `localStorage` を使用して、診断の回答、スコア、AIコメントなどの状態を永続化する。
  - 簡易診断の結果（組織プロフィール）は、詳細診断の初期データとして利用される。

### 3.4. 印刷機能

- **目的**: 詳細診断結果をA4用紙に適したレイアウトで印刷できるようにする。
- **実装**:
  - `src/app/globals.css` に `@media print` ルールを定義。
  - 印刷時には、画面表示用のUI（ボタンなど）を非表示 (`.no-print`) にする。
  - チャートのサイズ、フォントサイズ、余白などを印刷用に最適化。
  - `break-before: page` などのCSSプロパティを利用して、セクションごとに適切に改ページを行う。
  - `src/components/DetailedResult.tsx` の印刷ボタン押下時に、JavaScriptで印刷用スタイルを適用し、 `window.print()` を呼び出す。

## 4. ディレクトリ構成

- **`src/app/`**: Next.jsのApp Routerに対応したルーティングとページコンポーネント。
  - `(page)/layout.tsx`: 全ページの共通レイアウト。
  - `(page)/page.tsx`: トップページ。
  - `diagnosis/page.tsx`: 診断ページ（簡易・詳細タブ）。
  - `result/page.tsx`: 診断結果表示ページ。
  - `terms/page.tsx`: 利用規約ページ。
- **`src/components/`**: 再利用可能なReactコンポーネント。
  - `ui/`: ShadCN/UIによって生成された基本的なUIコンポーネント（Button, Cardなど）。
  - `SimpleDiagnosisForm.tsx`, `DetailedDiagnosisForm.tsx`: 各診断のフォーム。
  - `SimpleResult.tsx`, `DetailedResult.tsx`: 各診断結果の表示。
- **`src/lib/`**: アプリケーション全体で利用されるヘルパー関数、型定義、静的データ。
  - `questions.ts`: 診断の質問項目と選択肢を定義。
  - `schemas.ts`: Zodを用いたフォームのバリデーションスキーマ。
  - `scoring.ts`: 回答からスコアを計算するロジック。
  - `types.ts`: TypeScriptの型定義。
  - `utils.ts`: 共通ユーティリティ関数（`cn`など）。
- **`src/ai/`**: Genkitを用いたAI関連の処理。
  - `genkit.ts`: Genkitの初期化設定。
  - `flows/detailed-diagnosis-commentary.ts`: 詳細診断のコメントを生成するAIフロー。
- **`src/hooks/`**: カスタムReactフック。
  - `use-diagnosis-store.ts`: 診断状態を管理するグローバルストア。
- **`public/`**: 静的ファイル（画像など）。
  - `TopLogo.png`: Faviconやページ内で使用されるロゴ画像。
- **`docs/`**: ドキュメントファイル。
  - `DESIGN.md`: この基本設計書。
