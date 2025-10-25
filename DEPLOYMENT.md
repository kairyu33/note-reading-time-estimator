# デプロイメントガイド

## Vercelへのデプロイ

### 前提条件
- GitHubアカウント
- Vercelアカウント（GitHubアカウントで登録可能）

### 手順

1. **GitHubリポジトリの作成**
   ```bash
   cd note-reading-time-estimator
   git init
   git add .
   git commit -m "Initial commit: note reading time estimator"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/note-reading-time-estimator.git
   git push -u origin main
   ```

2. **Vercelへのデプロイ**
   - https://vercel.com にアクセス
   - "Import Project" をクリック
   - GitHubリポジトリを選択
   - プロジェクト設定:
     - Framework Preset: その他
     - Build Command: `npx expo export -p web`
     - Output Directory: `dist`
     - Install Command: `npm install --legacy-peer-deps`
   - "Deploy" をクリック

3. **デプロイ完了**
   - 数分でデプロイが完了します
   - `https://your-project.vercel.app` でアクセス可能になります

### 環境変数の設定（統計機能を追加後）

Vercelのダッシュボードで以下の環境変数を設定：

```
NEXT_PUBLIC_API_URL=https://your-api.vercel.app
```

### 自動デプロイ

- mainブランチへのpushで自動的に本番環境にデプロイ
- 他のブランチへのpushでプレビュー環境を自動作成

## ローカルでのビルドテスト

```bash
# Web用にビルド
npx expo export -p web

# ビルド結果を確認
cd dist
npx serve
```

## トラブルシューティング

### ビルドエラーが発生する場合

```bash
# キャッシュをクリア
rm -rf .expo node_modules
npm install --legacy-peer-deps
```

### 依存関係の警告

`react-native-screens`のバージョン警告は無視して問題ありません。
Web版では使用されないパッケージです。
