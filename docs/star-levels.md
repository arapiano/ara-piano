# ARA PIANO の難易度

新曲は動画タイトル末尾に半角整数で ★1〜★10 のいずれかを一度記載する。★1〜3 は初級、★4〜7 は中級、★8〜10 は上級。「初心者におすすめ」は選曲で独立管理する。

1. プロジェクトの当日の利用枠を確認し、動画情報を取得する。Organizerと別の取得処理を同時実行しない。既存キャッシュで再計算するだけならAPIは不要。
2. 既存の紐付けで動画IDを確認する。動画タイトルだけから数値を抽出し、他動画を紹介する説明文は使用しない。星がなければ未設定。例外は data/verified-versions.csv にアレンジID・動画ID・確認根拠を記録する。確認済みの星とタイトルが矛盾した場合は生成を停止する。
3. node scripts/build-song-library.mjs → node scripts/validate-song-library.mjs → node scripts/export-arrangement-master.mjs → node scripts/build-categories.mjs → node scripts/test-difficulty.mjs を実行。差分で既存の星の欠落・変更、販売リンク、公開状態を確認してから公開する。CSV の stars が正式な数値で、difficulty は元の参考分類として残す。
4. 再生リストは同じ levelFor で分類し、実際の所属との差分を承認対象にする。星未設定は自動追加しない。既存の手動選曲・除外を優先する。タイトル変更は別途承認が必要。
