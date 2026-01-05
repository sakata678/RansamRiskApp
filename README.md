# ランサムウェア被害リスク診断アプリ

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-cyan?logo=tailwind-css)](https://tailwindcss.com/)
[![ShadCN/UI](https://img.shields.io/badge/ShadCN/UI-black?logo=shadcn-ui&logoColor=white)](https://ui.shadcn.com/)
[![Genkit](https://img.shields.io/badge/Genkit-blueviolet?logo=google-cloud)](https://firebase.google.com/docs/genkit)

## 1. 概要

本アプリケーションは、ユーザーが質問に回答することで、自身の組織がランサムウェアによる被害を受けるリスクを診断するWebアプリケーションです。
診断には「簡易診断」と「詳細診断」の2種類があり、詳細診断では生成AI（Google Gemini）による具体的なアドバイスを提供します。

### 主な機能

- **簡易診断**: 10問の簡単な質問で、手軽にリスクの全体像（0-100%）を把握できます。
- **詳細診断**: 約36問の詳細な質問により、6つの評価軸でリスクを多角的に分析し、AIによる具体的な対策案を得られます。
- **AIによるアドバイス**: 詳細診断の結果を基に、パーソナライズされた課題、改善点、対策案をAIが生成します。
- **結果の永続化**: 回答内容や診断結果はブラウザの `localStorage` に保存され、リロードしても状態が維持されます。
- **印刷機能**: 詳細診断の結果をA4用紙に適したレイアウトで印刷できます。

## 2. 技術スタック

- **フレームワーク**: Next.js (App Router)
- **言語**: TypeScript
- **UIライブラリ**: React, ShadCN/UI
- **スタイリング**: Tailwind CSS
- **状態管理**: Zustand (実質的には`use-sync-external-store`を用いたカスタムフック `useDiagnosisStore`)
- **フォーム管理**: React Hook Form, Zod
- **AI連携**: Genkit (Google Gemini)
- **チャート**: Recharts

## 3. セットアップと実行

### 前提条件

- Node.js (v22推奨)
- pnpm

### インストール

プロジェクトのルートディレクトリで、以下のコマンドを実行して依存関係をインストールします。

```bash
pnpm install
```

### 開発サーバーの起動

以下のコマンドで開発サーバーを起動します。

```bash
pnpm dev
```

ブラウザで `http://localhost:3000` を開くと、アプリケーションが表示されます。

### 環境変数

AI機能を利用するには、`GEMINI_API_KEY` が必要です。プロジェクトのルートに `.env.local` ファイルを作成し、以下のようにAPIキーを設定してください。

```.env.local
GEMINI_API_KEY="your-google-ai-api-key"
```

## 4. ディレクトリ構成

```plaintext
src
├── app/                  # Next.js App Router（ページとレイアウト）
│   ├── diagnosis/        # 診断ページ
│   ├── result/           # 結果表示ページ
│   └── ...
├── components/           # Reactコンポーネント
│   ├── ui/               # ShadCN/UIコンポーネント
│   ├── DetailedResult.tsx  # 詳細診断結果の表示
│   ├── SimpleDiagnosisForm.tsx # 簡易診断フォーム
│   └── ...
├── lib/                  # ヘルパー関数、型定義、静的データ
│   ├── questions.ts      # 診断の質問項目
│   ├── schemas.ts        # Zodバリデーションスキーマ
│   ├── scoring.ts        # スコア計算ロジック
│   └── types.ts          # TypeScript型定義
├── ai/                   # GenkitによるAI関連の処理
│   ├── genkit.ts         # Genkitの初期化
│   └── flows/            # AIフロー
├── hooks/                # カスタムReactフック
│   └── use-diagnosis-store.ts # グローバル状態管理
└── ...
```

## 5. 設計思想

詳細な設計情報については、[docs/DESIGN.md](./docs/DESIGN.md) を参照してください。
