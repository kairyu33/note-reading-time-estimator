# 環境変数の設定方法

このアプリは**環境変数なしでも動作します**。統計機能はオプショナルです。

## 統計機能を有効にする場合

### ローカル開発

1. `.env.example`をコピーして`.env.local`を作成:
   ```bash
   cp .env.example .env.local
   ```

2. `.env.local`を編集:
   ```env
   EXPO_PUBLIC_ANALYTICS_API_URL=https://note-reading-analytics-api.vercel.app
   ```

3. アプリを再起動:
   ```bash
   npm start
   ```

### Vercelデプロイ時の設定

#### 方法1: Webダッシュボード（推奨）

1. https://vercel.com/dashboard にアクセス
2. プロジェクト `note-reading-time-estimator` を選択
3. Settings → Environment Variables
4. 以下を追加:
   - **Name**: `EXPO_PUBLIC_ANALYTICS_API_URL`
   - **Value**: `https://note-reading-analytics-api.vercel.app`
   - **Environments**: Production, Preview, Development（すべて選択）
5. "Save" をクリック
6. Deployments → 最新のデプロイ → "Redeploy" をクリック

#### 方法2: Vercel CLI

```bash
cd note-reading-time-estimator

# 環境変数を追加
npx vercel env add EXPO_PUBLIC_ANALYTICS_API_URL

# プロンプトに従って値を入力
# Production: https://note-reading-analytics-api.vercel.app
# Preview: https://note-reading-analytics-api.vercel.app
# Development: https://note-reading-analytics-api.vercel.app

# 再デプロイ
npx vercel --prod
```

## 統計機能を無効にする場合

環境変数を設定しなければ、統計機能は自動的に無効になります。
アプリは通常通り動作し、統計は収集されません。

## 確認方法

### 統計が有効な場合
- ブラウザの開発者ツール（F12）→ Network タブ
- アプリを使用すると `/api/track` へのリクエストが表示される

### 統計が無効な場合
- `/api/track` へのリクエストは送信されない
- アプリは統計なしで動作

## トラブルシューティング

### 環境変数が反映されない

1. `.env.local`ファイルの場所を確認（プロジェクトルート）
2. ファイル名が正確か確認（`.env.local` であって `.env.local.txt` ではない）
3. アプリを再起動
4. Vercelの場合は再デプロイ

### 統計が送信されない

1. 環境変数が正しく設定されているか確認
2. 統計APIがデプロイされているか確認
3. ブラウザのコンソールでエラーを確認（開発モードのみ）

## セキュリティ

- `.env.local` ファイルは `.gitignore` に含まれているため、Gitにコミットされません
- 環境変数は本番ビルド時にバンドルされるため、クライアント側で確認可能です
- API URLは公開情報として扱ってください（秘密情報ではありません）
