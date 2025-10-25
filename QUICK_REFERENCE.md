# Quick Reference - note読了時間予想ツール

## 🚀 クイックスタート（30秒）

```bash
cd /c/Users/tyobi/note-reading-time-estimator
npm start
# Webブラウザで開く場合: 'w' を押す
```

## 📁 プロジェクト構造（一目でわかる）

```
note-reading-time-estimator/
├── app/                    # 📱 画面ファイル
│   ├── (tabs)/
│   │   ├── index.tsx      # メイン分析画面
│   │   └── settings.tsx   # 設定・情報画面
│   └── _layout.tsx
│
├── components/             # 🎨 UIコンポーネント
│   ├── ResultCard.tsx     # 結果表示カード
│   └── SuggestionList.tsx # 改善案リスト
│
├── utils/                  # 🧮 計算ロジック
│   ├── textAnalysis.ts    # テキスト分析
│   ├── readingTime.ts     # 読了時間計算
│   ├── readability.ts     # 読みやすさ評価
│   └── suggestions.ts     # 改善案生成
│
├── types/                  # 📝 型定義
│   └── analysis.ts
│
└── constants/              # ⚙️ 設定値
    └── ReadingConfig.ts
```

## 📊 主要な関数（コピペ用）

### テキストを分析
```typescript
import { analyzeText } from './utils/textAnalysis';

const result = analyzeText("あなたのテキスト");
// => { totalCharacters, kanjiRatio, difficultyScore, ... }
```

### 読了時間を計算
```typescript
import { calculateReadingTime } from './utils/readingTime';

const time = calculateReadingTime(1000, 50); // 1000文字、難易度50
// => { minutes: 2, seconds: 30, totalSeconds: 150, ... }
```

### 読みやすさを評価
```typescript
import { calculateReadability } from './utils/readability';

const score = calculateReadability(35, 5, 15, 0.25);
// => { overallScore: 85, rating: 'Excellent', ... }
```

### 改善案を生成
```typescript
import { generateSuggestions } from './utils/suggestions';

const suggestions = generateSuggestions(35, 5, 15, 0.25, 1000, 85);
// => [{ id, type, severity, message, detail }, ...]
```

## 🎯 理想的な値（コーディング時の参考）

```typescript
// 文字数
const IDEAL_LENGTH = {
  min: 1000,   // 最小
  optimal: 2000, // 最適
  max: 3000,   // 最大
};

// 読了時間
const IDEAL_READING_TIME = {
  min: 3 * 60,  // 3分
  max: 5 * 60,  // 5分
};

// 文の長さ
const IDEAL_SENTENCE_LENGTH = {
  min: 20,
  max: 40,
};

// 段落構成
const IDEAL_PARAGRAPH = {
  sentencesMin: 3,
  sentencesMax: 5,
};

// 漢字比率
const IDEAL_KANJI_RATIO = {
  min: 0.20,  // 20%
  max: 0.30,  // 30%
};
```

## 🔧 設定値の変更方法

### 読書速度を調整
**ファイル**: `constants/ReadingConfig.ts`

```typescript
export const READING_SPEED = {
  MIN_CPM: 400,      // ← ここを変更
  AVERAGE_CPM: 500,  // ← ここを変更
  MAX_CPM: 600,      // ← ここを変更
} as const;
```

### スコアの重み付けを調整
```typescript
export const SCORING_WEIGHTS = {
  SENTENCE_LENGTH: 0.35,      // 35% ← 変更可能
  PARAGRAPH_STRUCTURE: 0.25,  // 25% ← 変更可能
  KANJI_BALANCE: 0.40,        // 40% ← 変更可能
} as const;
// 注意: 合計が1.0になること
```

## 🐛 よくあるエラーと解決法

### エラー: "Cannot find module"
```bash
# 解決法: 依存関係を再インストール
npm install --legacy-peer-deps
```

### エラー: "Port 8081 is already in use"
```bash
# 解決法: 別のポートで起動
npx expo start --port 8082
```

### 画面が真っ白
```bash
# 解決法: キャッシュをクリア
npx expo start -c
```

## 📱 プラットフォーム別コマンド

```bash
# Web版（推奨: 最も簡単）
npm run web

# iOS版（Mac限定）
npm run ios

# Android版（エミュレータ必要）
npm run android

# 実機でテスト
npm start
# → Expo Goアプリをインストール
# → QRコードをスキャン
```

## 🎨 カラーパレット

```typescript
// アクセントカラー
const ACCENT_COLOR = '#007aff';  // iOS Blue

// スコア色
const SCORE_COLORS = {
  excellent: '#10b981',  // Green
  good: '#3b82f6',       // Blue
  fair: '#f59e0b',       // Amber
  poor: '#ef4444',       // Red
};

// テーマ色
const THEME_COLORS = {
  light: {
    background: '#ffffff',
    text: '#000000',
    card: '#f8f9fa',
    border: '#e9ecef',
  },
  dark: {
    background: '#1a1a1a',
    text: '#ffffff',
    card: '#2d2d2d',
    border: '#404040',
  },
};
```

## 📝 サンプルテキストの使い方

```typescript
import { SAMPLE_TEXTS } from './utils/sampleTexts';

// すべてのサンプルを取得
const allSamples = SAMPLE_TEXTS;

// 特定のサンプルを取得
const sample = SAMPLE_TEXTS[1]; // 中程度のサンプル

// サンプル数
const count = SAMPLE_TEXTS.length; // 8

// ループ処理
SAMPLE_TEXTS.forEach(sample => {
  console.log(sample.name);
  console.log(sample.text);
});
```

## 🔍 デバッグ用コマンド

```bash
# TypeScriptの型チェック
npx tsc --noEmit

# コードのフォーマット
npx prettier --write .

# ESLintチェック
npx eslint .

# 依存関係の確認
npm list --depth=0

# ビルドサイズの確認
npx expo export:web
# → web-build/フォルダのサイズを確認
```

## 📊 パフォーマンスベンチマーク

```typescript
// 分析速度の計測
const start = performance.now();
const result = analyzeText(longText);
const end = performance.now();
console.log(`分析時間: ${end - start}ms`);

// 期待値:
// 100文字: < 1ms
// 1,000文字: < 5ms
// 10,000文字: < 50ms
```

## 🚀 本番デプロイ（将来）

### Web版
```bash
# ビルド
npx expo export:web

# Vercelにデプロイ
vercel deploy

# Netlifyにデプロイ
netlify deploy --dir=web-build
```

### モバイル版
```bash
# EAS CLIインストール
npm install -g eas-cli

# EAS設定
eas build:configure

# ビルド実行
eas build --platform all

# ストアに提出
eas submit --platform all
```

## 📚 重要ファイルの場所

```
設定ファイル:
├── package.json          # 依存関係
├── app.json             # Expo設定
├── tsconfig.json        # TypeScript設定
└── constants/ReadingConfig.ts  # アルゴリズム設定

ドキュメント:
├── README.md            # プロジェクト概要
├── GETTING_STARTED.md   # 初心者ガイド
├── TECHNICAL_DOCS.md    # 技術仕様
├── PROJECT_SUMMARY.md   # 完成報告
└── QUICK_REFERENCE.md   # このファイル

メインコード:
├── app/(tabs)/index.tsx      # メイン画面
├── utils/textAnalysis.ts     # 分析エンジン
├── utils/readingTime.ts      # 時間計算
└── utils/readability.ts      # スコアリング
```

## 🎓 学習リソース

### Expo関連
- 公式ドキュメント: https://docs.expo.dev/
- Expo Router: https://docs.expo.dev/router/introduction/

### React Native
- 公式ドキュメント: https://reactnative.dev/
- コンポーネント: https://reactnative.dev/docs/components-and-apis

### TypeScript
- 公式ドキュメント: https://www.typescriptlang.org/docs/

## 💡 開発のヒント

### コンポーネントを追加する場合
1. `components/`に新しいファイルを作成
2. TypeScriptの型を定義
3. JSDocコメントを追加
4. 使用する画面でimport

### 新しい分析機能を追加する場合
1. `utils/`に新しい関数を追加
2. `types/analysis.ts`に型を追加
3. メイン画面で統合
4. ResultCardで表示を追加

### サンプルを追加する場合
1. `utils/sampleTexts.ts`を開く
2. `SAMPLE_TEXTS`配列に追加
3. 期待値を設定

## ⚡ パフォーマンス最適化のコツ

```typescript
// 1. useMemoで再計算を防ぐ
const analysis = useMemo(() => analyzeText(text), [text]);

// 2. useCallbackでコールバックをメモ化
const handleAnalyze = useCallback(() => {
  // 分析処理
}, [inputText]);

// 3. 長いリストはFlatListを使う
<FlatList
  data={suggestions}
  renderItem={({item}) => <SuggestionItem suggestion={item} />}
  keyExtractor={item => item.id}
/>
```

## 🔐 セキュリティのベストプラクティス

```typescript
// 1. ユーザー入力をサニタイズ
const sanitizedText = inputText.trim();

// 2. 最大文字数を制限
const MAX_CHARACTERS = 100000;
if (text.length > MAX_CHARACTERS) {
  throw new Error('Text too long');
}

// 3. XSS対策（Web版）
// React Nativeは自動的にエスケープするので安全
```

---

## 📞 サポート

問題が発生した場合:
1. このファイルで解決策を探す
2. README.mdを確認
3. TECHNICAL_DOCS.mdで詳細を確認
4. GitHubのIssuesで質問

---

**最終更新**: 2025-10-24
**バージョン**: 1.0.0
