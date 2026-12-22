# ARA PIANO 運用マニュアル

GA4導入時の本番基準は `f318ba7`。今回の開発は完了。今後の改善は告知後の利用状況と反応を見て判断する。

## YouTubeコミュニティ投稿の前後

1. 告知前に [日本語版](https://www.ara-piano.com/repertoire-finder) と [英語版](https://www.ara-piano.com/en/repertoire-finder) を確認し、投稿日時、言語、リンク、GA4プロパティのタイムゾーンを記録。GA4導入前の期間は未計測として扱う。
2. 初日はGA4のリアルタイムで受信を確認。テストする場合は解析に同意し、Summer ★5 → 同じくらい → おすすめを見る → もっと見るの順で操作する。自分のテストも集計に含まれ得る。
3. 投稿後7日、28日で同じ集計を保存。比較できる場合は直前の同じ曜日構成・日数と比べる。日本語と英語を分け、人数と割合を併記。告知以外の流入もあるため投稿の直接効果とは断定しない。現行実装はURLのクエリと参照元をGA4に渡さず、UTMによる流入識別も前提にしない。
4. コメントで挙がった曲・版・欠けたリンク、選曲が易しすぎる／難しすぎる例を下の確認リストと突き合わせる。テスト用の個人情報や検索語は解析へ送らない。

## GA4 の読み方

測定ID `G-0ZXGJXXMB2`。本番 www.ara-piano.com の同意済みブラウザのみ。拒否・広告ブロックなどにより実数と異なる。選択は最長180日。各ページ下部のCookie設定で変更できる。ローカルプレビューは計測しない。

運営者がリアルタイムで確認済みのイベントは `page_view`、`finder_visit`、`finder_results_view`、自動収集の `first_visit` と `session_start`。後二者はブラウザ等の初回訪問とセッション開始を示す。他は実装・送信テスト済みで、管理画面での受信確認は別途行う。

イベントスコープで登録済みの4項目は、販売サービス `store_name`、難易度 `difficulty`、利用言語 `site_language`（ja / en）、利用ページ `site_section`（home / library / score / finder / privacy）。言語と利用ページはサイトが送るイベントに共通。サービスと難易度は対象イベントにだけ付く。

| イベント名 | カウントの単位と追加パラメータ |
| --- | --- |
| page_view | 同意後の初回表示とパスの変更。page_location、page_title。クエリやページ内アンカーの変更だけでは増えない |
| sheet_search | トップから非空の検索で結果ページへ到着、または一覧で入力が750ミリ秒止まったとき。再入力で増える。検索文字列や件数は送らない |
| difficulty_select | トップ・一覧で選択した beginner / intermediate / advanced、Finderで押した easier / same / harder が difficulty。初期値のまま操作しない場合は記録されない |
| finder_visit | Finderページの計測開始。推薦実行数ではない |
| finder_results_view | 空でない推薦結果の表示1回。「もっと見る」後も含む。piece_count はその回の曲数（1〜5）。登録済み4項目とは別の数値パラメータ |
| finder_more | 「もっと見る」を押した回数 |
| youtube_click | YouTubeへのリンク・サムネイルのクリック。埋め込みの再生回数ではない |
| sheet_store_click | 外部サービスへのクリック。store_name は Piascore / mymusic5 / kokomu / mucome / Mapianist / Music Bells / LINE / Apple Music / Spotify / Audiostock。購入完了は取得しない |

`finder_search`、`finder_piece_click`、`finder_purchase_click` 等はブラウザ内部の通知名。GA4で動画・販売を集計するときは上表の共通イベントを使う。0件検索の回数、推薦された個別の曲名、実際の売上はこの設定からは算出できない。

## 集計の作り方

- GA4の「探索」→「自由形式」で行にイベント名、列に利用言語、値にイベント数と総ユーザー数を設定。利用ページを finder に絞る。販売先の内訳は sheet_store_click だけを抽出し、行を販売サービスに変更。全サイトの楽譜だけを集計する場合は上表の先頭6サービスに限定する。
- 難易度は difficulty_select に限定し、利用ページと難易度で分ける。トップ・一覧の絶対的な難易度とFinderの相対的な希望を混ぜない。
- 「ファネルデータ探索」で開始ステップを固定し、間接ステップを許可。同じ観測期間、利用ページ finder で、① finder_visit → ② finder_results_view → ③ sheet_store_click を設定。③を youtube_click、finder_more に変えた版も作る。②到達者÷①到達者が推薦表示率、③到達者÷②到達者が各行動率。分母ゼロは算出不可。ユーザー単位で比較し、イベント回数同士を利用者の割合としない。セッションをまたぐ可能性がある。
- 結果表示率が低い場合は難易度未登録、候補切れ、入力途中の離脱を調べる。「もっと見る」が多い場合は探索を楽しんでいる可能性もあるため、動画・販売クリックとコメントを併読する。
- 記録例は「期間／言語／訪問者数／結果到達者数／動画・販売・追加推薦の各到達者数／販売先別クリック数／コメント要旨」。日別の人数を合算せず期間全体で集計する。

## 新曲・既存曲の更新

1. 別の作業ブランチで開始。変更前に `git status -sb` を確認。編集するのは [商品マスター](../data/sheet-music-master.csv)。[アレンジ一覧](../data/arrangement-master.csv) は確認用の自動出力で、直接編集すると次回消える。既存行は source_record_ids から商品マスターの id へたどる。
2. 商品マスターはUTF-8、列名を維持。新規は一意の id と slug、日英の曲名・作者、判明した難易度、ジャンル、youtube_id、各サービスの直接商品URLを入力。同一版は1行にまとめ、別版は別行。既存のIDと公開済みslugは保持。空欄を推測で埋めず、未確認項目は review_fields と needs-review で記録。
3. 手動補正は data/ 内の song-group-overrides.csv（曲の統合・分離）、song-metadata-overrides.csv（表記・別名）、arrangement-overrides.csv（版・表示名・動画URL）。同一曲の同じ版だけ同じ arrangement_id にする。手動の版指定は公開根拠になるため、全リンクを確認してから登録。needs-review だけで非公開にはならない。
4. 新しい動画は [動画一覧](../data/imports/youtube-channel-flat.json) の entries に公式データの id と title を既存の形式で追記し、既存IDを残す。APIコマンドはこの一覧を読み、新着を自動発見しない。必要時のみ `npm run catalog:youtube:api`。概要欄の変更・期限管理には `npm run catalog:youtube:api -- --refresh-stale=30` を使い、対象の取得日時と結果を確認。キーはGit対象外の .env.local のみ。新規取得や保存継続時は[公式ポリシー](https://developers.google.com/youtube/terms/developer-policies)を確認する。
5. 下記を上から順に実行する。import は商品CSVを読み込み、reconcile はその結果と取得済み動画を照合し、公開判定・一覧・レポートを再生成する。catalog:export は逆方向なのでCSV編集直後には使わない。

```sh
npm run catalog:import
npm run catalog:youtube:reconcile
npm run validate:data
npm run catalog:group:validate
npm run lint
npm run build -- --webpack
git diff --stat
```

6. [公開件数](../reports/publication-status.json) と差分を確認。リンク減少、別版の混入、意図しない公開があれば作業を止める。日英の検索・詳細・Finder、該当動画と購入先、旧URLをローカル確認。日本語はPiascore、mymusic5、kokomu、mucome、英語はmymusic5、Mapianist。入力CSV、補正、生成物とレポートを一緒に保存する。本番反映は別作業。

## 保存状況と次回の確認リスト

- 本番基準は元商品808件、内部434曲・443アレンジ・販売リンク1,118件。公開369曲・370アレンジ・動画370件・販売リンク1,045件。英語118曲は日本語版と重なる。動画キャッシュは当時の対象761本分。
- 最優先は [手動照合22件](../reports/manual-review-phase2.6.csv)。同一サービスの複数URLが混在する21件と、既存商品に一致しなかった[「彼こそが海賊」1件](../reports/youtube-unmatched-videos.csv)。動画と版の対応を確認し、確定分だけ反映する。
- [未公開73アレンジ](../reports/unpublished-arrangements.csv) と [曲のグループ候補](../reports/song-grouping-review.csv) を確認。22件とは集計単位が異なり、合算しない。既存の販売リンクも順次本人確認。販売者管理画面の一覧で未登録・販売終了分を照合する。
- 公開分の星付きは206件。星も難易度もない32件はFinderの比較対象外。ジャンルは12件のみ、曲調は未登録。実際の利用頻度やリクエストを踏まえて補う。手動確認時には「戦場のメリークリスマス」の2版と「旅立ちの日に」「旅立ちの日に…」の分離を維持する。
- 復元は下記のように別フォルダで行い、現行作業を残す。GA4導入前は backup/production-before-ga4-b37d285、Finder導入前は backup/production-before-finder-069b472、ライブラリ導入前は backup/production-before-sheet-library-20261221。復元先に .env.local は含まれない。

```sh
git worktree add --detach ../ara-piano-check-f318ba7 f318ba7
```

これはローカルの確認用コピーを作るだけで、本番を切り替えない。
