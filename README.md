# ARA PIANO Redesign — Local Working Copy

[運用マニュアル](docs/operations-ja.md) — GA4のイベント・告知後の効果測定・楽曲更新・要確認一覧・復元方法。本番基準は `f318ba7`。

ARA PIANO公式サイトと、確認済みデータのみを表示する Sheet Music Library の作業コピーです。

## 次回の作業開始場所

このフォルダをCodexで開いてください。

```text
/Users/kazumasaaramoto/Documents/Codex/2026-08-24/x20-less-is-more-x20-ara/outputs/ara-piano-redesign
```

作業ブランチ：`codex/sheet-library-phase1`

## ローカルプレビュー

依存関係がインストール済みの場合：

```bash
cd "/Users/kazumasaaramoto/Documents/Codex/2026-08-24/x20-less-is-more-x20-ara/outputs/ara-piano-redesign"
npm run dev -- --port 3001
```

ブラウザで <http://localhost:3001/> を開きます。楽譜ライブラリは
<http://localhost:3001/sheet-music>、英語版は
<http://localhost:3001/en/sheet-music> です。

本番ビルドに近い状態で確認する場合：

```bash
npm run build
npm run start -- --port 3001
```

## 現在の構成

1. Hero
2. Store
3. YouTube
4. About
5. Contact
6. Footer

グローバルナビゲーションは `About / Sheet Music / Store / YouTube / Contact / EN`。トップの検索窓から楽譜ライブラリへ、下の「次の一曲を見つける」からRepertoire Finderへ移動できます。

## 楽譜ライブラリ

- 全取得データは削除せず、`src/data/song-library.json` と `data/arrangement-master.csv` に保持しています。
- 公開画面では `publication_status=published` の確認済みアレンジだけを表示します。
- 未公開・要確認データは `reports/unpublished-arrangements.csv` で確認できます。
- 公開件数は `reports/publication-status.json` に日英別・サービス別で記録されます。
- YouTube概要欄の取得キャッシュは `data/imports/youtube-descriptions.json` に保存済みです。
- データの修正と再生成手順は `docs/sheet-music-library.md` を参照してください。

## 主なファイル

- `src/app/components/BrandSite.tsx` — 日英共通のページ内容、メニュー、受賞歴、フォーム処理
- `src/app/globals.css` — デザインシステム、アニメーション、レスポンシブ表示
- `src/app/page.tsx` — 日本語ページ
- `src/app/en/page.tsx` — 英語ページ
- `public/kazumasa-aramoto-signature.png` — Kazumasa Aramotoのサイン
- `public/ara-chan.png` — アラちゃん画像（240×240px、透過PNG）
- `REDESIGN_PLAN.md` — 現行サイトから新デザインへの移行メモ

## 検証コマンド

```bash
npm run catalog:group:validate
npm run validate:data
npm run lint
npm run build -- --webpack
```

## 本番反映前の注意事項

- `.env.local` の `YOUTUBE_DATA_API_KEY` はGit管理外です。値をログ、報告書、公開環境へ含めないでください。
- 未確認の楽譜リンクを公開へ移す前に、アレンジとの対応を手動確認してください。
- Contactは既存のFormspree送信先とバリデーションを維持しています。

## 復元情報

- 元サイト保存タグ：`backup/pre-redesign-20260826-212253`
- 元サイト完全バックアップ：`../backups/ara-piano-20260826-212253`
- 2026-08-27復旧スナップショット：`backup/ara-piano-recovered-20260827-054619`
- 楽譜ライブラリ公開直前タグ：`backup/pre-sheet-library-publication-20261221-214730`

公開前の状態へ戻す場合は、対象タグから新しい復元ブランチを作成してください。

```bash
git switch -c restore/pre-sheet-library-publication backup/pre-sheet-library-publication-20261221-214730
```
