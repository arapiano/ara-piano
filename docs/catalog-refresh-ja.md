# 楽譜の更新と公開前確認

## 2026-12-23 追加照合後の運用

手動で確認したリンクは data/verified-links.csv に、星・分類・サイズの補正は data/verified-versions.csv に保存する。アレンジIDと動画IDを必ず一緒に指定する。元の非公開版を維持し、公開済みの同一版に確認した販売先だけを追加できる。

今回の確認事項は [要確認13件](../reports/owner-review.csv)、[商品79件](../reports/seller-audit.csv)、[混在21動画の版別対応](../reports/version-audit.csv) を参照。P は Piascore、K は kokomu、M は mymusic5、A は Mapianist、U は mucome。混在動画は自動統合から除外し、確認済みの対応表を保存している。catalog-review.csv は機械検出の履歴であり、除外済み商品も含む。

更新スクリプトは .catalog-runs/ の実行別フォルダに before.tar、refresh.log、work/ を保存する。取得中の変更は作業コピーに限定し、API欠損・販売者一覧の5%超の減少・日英別件数の2%超の減少・既存リンクの削除や変更・非公開版の変更などで停止する。停止時は work/reports/ の差分を確認する。生成前の通信障害時はログを確認する。承認済みの削除や手動修正は別ブランチで個別に反映し、検証後に保存する。バックアップには動画データが含まれるため、保存期間に注意し、公開フォルダへ置かない。

2026-12-23 の基準はローカルタグ `backup/pre-catalog-refresh-20261223`。比較には `git diff backup/pre-catalog-refresh-20261223 -- data reports src/data` を使う。旧状態は `git worktree add --detach ../ara-before-refresh backup/pre-catalog-refresh-20261223` で別フォルダに開ける。公開・pushは別作業。

## 更新時

1. 未保存の修正をコミットし、作業ブランチで `sh scripts/refresh-catalog.sh` を実行する。YouTube APIキーは .env.local のみ。公開動画一覧と既知IDの和集合を50件ずつ更新。販売者一覧は reports/snapshot/data 以下に取得し、手入力マスターから分離する。取得ログは .catalog-runs/ に残す。月次や大量編集後の手動実行を想定。自動配信・定期実行は設定していない。
2. 通信エラー時は実行別ログを確認して再実行する。商品ページの確認は原則24時間キャッシュ。取得失敗や一覧への未掲載を販売終了とは判断しない。公開一覧のページ構造や上限（Piascoreは17ページ）、利用条件に変更があれば取得方法を見直す。
3. [差分](../reports/catalog-changes.csv) は商品ID単位。add は新規表示、hold は旧表示から外れた商品、url は同じ商品のURL変更、video は代表動画の変更。hold の全件が販売終了とは限らない。[旧ドメイン](../reports/legacy-mymusic.csv) の review-id は同じ動画で商品番号が変わったもの。
4. [確認リスト](../reports/catalog-review.csv) で missing、unavailable、unknown、check public URL、複数版混在、販売者一覧のみの順に確認。販売者一覧のみの中には別商品番号での再登録や非公開版を含む。[非公開一覧](../reports/unpublished-arrangements.csv) と重なるため件数を足さない。mucome は概要欄照合に限定。mymusic5 は概要欄の商品IDごとに確認し、販売者ページの全商品の網羅は保証しない。購入操作は行わない。
5. 新曲候補は reports/youtube-unmatched-videos.csv と youtube-new-listings.csv から動画ID・商品ID・版を照合し、data/sheet-music-master.csv に追記する。後者は元マスターにない補完済みリンクも含む。楽曲の統合は song-group-overrides.csv、表示名は song-metadata-overrides.csv、手動確認済みの版は arrangement-overrides.csv で管理。いずれも data 内。自動生成の arrangement-master.csv は直接編集しない。
6. 修正後は `node scripts/import-sheet-catalog.mjs && npm run validate:data && npm run catalog:youtube:reconcile && npm run catalog:group:validate && node scripts/catalog-diff.mjs HEAD`。基準は作業開始時のコミットを指定できる。判定保留の間は同曲でも別版を維持する。複数の動画が同じ商品を指す場合は全リンクを含む動画を優先する。矛盾があれば確認に回す。
7. `npm run lint && npm run build -- --webpack` 後、`npm run start -- --hostname 127.0.0.1 --port 3017` で確認する。日本語・英語の検索、版切替、Finderの再推薦を確認し、承認まで公開しない。

今回の分類は動画タイトルの数字と「レベル☆☆」表記を使用。ジャンル・季節・演奏形態の空欄は推定しない。確認優先は「Film out」のmucome公開URL、旧版の差し替え、複数商品の混在動画。
