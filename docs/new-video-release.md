# 新曲を新着動画と楽譜ライブラリに掲載する

## 公開時

1. ARA PIANOの通常動画を「公開」にする。タイトルは「曲名（English Title）」アーティスト名【ピアノ】★7 の形にする。★1〜10を1つ記載する。英題を省いた場合は原題を共用する。
2. 概要欄の最初に以下のように、そのアレンジのURLだけを1行に1つ掲載する。例の番号は実際の商品に置き換える。

```text
🎼 楽譜はこちら
https://www.kokomu.jp/sheet-music/sleigh-ride-leroy-anderson-278567
🎼 Sheet Music
https://mymusic5.com/applink?sheet_id=587943
https://www.mapianist.com/sheet/304301
```

自動登録には対象URLが最低1件必要。両言語で掲載したい場合はmymusic5が共通。日本語版はほかにPiascore、kokomu、mucome、英語版はMapianistに対応する。mymusic5はapplinkのsheet_idまたは www.mymusic5.com/arapiano/番号 を使用。Piascoreは store.piascore.com/scores/番号、mucomeは mucome.net/work?id=番号。すべてhttpsで、追跡用パラメータなしで記載する。動画と商品が一致するか公開前に確認する。処理は概要欄の公式リンクを根拠とし、販売ページの内容や販売継続を自動保証しない。

## 自動反映と例外

GitHub Actions の Refresh homepage videos が毎日日本時間6時17分に起動予定。混雑時の遅延あり。公開後すぐ確認する場合は main の Run workflow を1回実行する。YouTube APIの他作業と合わせた日次上限を守るため、手動起動は米国太平洋時間の同じ日に原則1回まで。1回最大20単位。成功して差分があれば自動コミット、Vercelの公開完了後に日英トップとリンクを確認する。

2026年12月25日以降のチャンネル投稿一覧の先頭50件を毎回照合する。非公開、限定公開、ライブ配信中、Shorts判定の動画は追加しない。既登録ID、非公開の楽譜は上書きしない。タイトル形式不一致、複数版、重複曲名や商品IDなどはジョブログの Review と動画IDを確認する。未登録なら形式を修正して次回再判定。既存曲の別版・登録済みリンクの変更は通常のマスター照合で扱う。既存の曲名やURLの変更が自動反映されるわけではない。

任意の翻訳、鍵盤数、作曲者、季節などは登録前に data/release-details.json に動画ID別に用意できる。登録後の元データは data/sheet-music-master.csv と data/release-evidence.json。自動登録では動画から得た星数と紐付けを保存し、未確認の属性は補完しない。公開条件を満たしたものを最新順で10件表示する。再生数のみの変化は順位不変なら最大7日間キャッシュを再利用する。

ローカルでの確認は最新mainを取り込み、node scripts/test-releases.mjs で模擬検証。npm run videos:refresh はAPIを使ってローカルファイルを更新するため、未保存の変更がない作業場所で実行する。API失敗や既存楽曲との差異が出た場合は自動公開しない。復元は該当コミットをgit revertして再検証する。誤登録時は次回の定期処理前に原因を解消する。
