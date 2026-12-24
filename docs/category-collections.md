# カテゴリの更新

楽譜更新後、プロジェクト直下で次を実行する。YouTube APIキーは既存の .env.local を使う。

```sh
node --env-file=.env.local scripts/category-playlists.mjs &&
node scripts/build-categories.mjs &&
npm run lint && npm run build -- --webpack
```

取得処理は公開プレイリストと公開動画IDのみを読み、全ページ取得後に .catalog-runs/playlists.json を更新する。再照合時は29日以内のキャッシュのみ使う。古いキャッシュは更新または削除する。公開ページでは外部APIを呼ばない。

- [取得結果](../reports/category-playlists.csv) の tag が空欄のリストは自動タグ付け対象外。新しいリストは data/category-playlists.json でプレイリストIDとカテゴリIDを対応付ける。難易度は既存ライブラリの星・難易度を優先する。
- data/category-selections.json はカテゴリごとの楽曲ID。全版に共通する作品や季節の選曲に使う。版固有のプレイリスト情報は動画ID経由で紐づける。初心者向けはタイトルの「初心者向け」、発表会は説明中の「発表会などにも最適」を採用。
- [件数](../reports/category-counts.csv) と [要確認](../reports/category-review.csv) を確認する。テーマ未確定でも公開中の楽譜は通常通り閲覧できる。公開可否は楽譜マスターで管理する。サービス構成を変えた場合は集計スクリプトの言語条件も更新する。
- src/lib/categories.ts でラベル、グループ、月別の掲載順を調整する。月は閲覧端末の現地時間。画像は public/categories/カテゴリID.webp、640×360。新しいカテゴリを追加したら日英の件数、掲載順、画像、共有URLを確認する。英語版の該当曲が0件なら一覧・サイトマップに掲載せず、日本語ページからの言語切替は英語版一覧へ移動する。
- Finderは既存の難易度・ジャンル・スコア・星の精度が同等の候補のみ共通テーマ数で並べ替える。鍵盤数と難易度タグは加点しない。
- GA4は同意後のみ category_card_click、category_view、category_filter_select を記録する。category_id、category_source がイベントスコープの追加候補。site_language と site_section は既存の定義を使う。共有用には ?from= を含めないURLを使用する。
- プレビューは npm run start -- --hostname 127.0.0.1 --port 3024 で起動する。データ更新処理には公開操作を含めない。

## サムネイルの鍵盤数

2026年12月24日の公開375版について、[全件の判定](../reports/thumbnail-keys-audit.csv)、[既存値との矛盾](../reports/thumbnail-keys-review.csv)、[明記なし](../reports/thumbnail-keys-unmarked.csv) を保存した。画像に明記された値でマスターの空欄を補ったものだけを data/thumbnail-keys.csv に記録している。動画IDとアレンジIDのペアを使用し、同曲の別版には転用しない。既存値と矛盾する場合は元データを優先し、確認が済むまで補完用CSVに追加しない。動画の差し替えや新しい元データとの矛盾があれば生成を停止する。

新規分の確認後は補完用CSVに arrangement_id,video_id,detected（61または88）を追記して次を実行する。プレイリストのキャッシュが古ければ先に上記の取得を行う。

```sh
node scripts/build-song-library.mjs && node scripts/export-arrangement-master.mjs && node scripts/build-categories.mjs && npm run catalog:group:validate
```

## 2026-12-24 公開時の設定

通年枠は初心者向け、61鍵、ジブリ、ディズニー、J-POP、クラシック。英語ではJ-Pop、ClassicalをDisneyの前に配置。季節枠は1〜2月に冬と卒業、3〜4月に卒業と春、5〜8月に夏と映画・ドラマ、9〜10月に秋とジャズ、11〜12月にクリスマスと冬。卒業が0曲の英語版では1〜2月はジャズ、3〜4月はアニメに差し替える。

公開前の復元タグは backup/pre-collections-20261224（bad502c）。別フォルダで確認するには git worktree add --detach ../ara-before-collections backup/pre-collections-20261224 を使用する。緊急時はVercelで直前の成功済み本番デプロイにロールバックし、Gitではカテゴリ関連の3コミットだけを新しい順にrevertして再検証する。本番履歴の強制上書きは行わない。
