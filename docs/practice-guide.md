# Practice Guide 初版

日英共通の本文は src/app/components/PracticeGuide.tsx。chapters が各章の見出し、steps が練習手順、questions がFAQ。実例は Happy Birthday to You（★1）。楽曲を差し替えるときは詳細ページのslug、動画ID、表示名、日英の画面例を一緒に確認する。画像は public/guide 内。速度設定は説明用の図で、実機の画面とは異なる。操作参考 https://support.google.com/youtube/answer/7509567?hl=ja

## 公開後のGA4

同意済みの本番アクセスに限る。「ページとスクリーン」で /guide と /en/guide を集計する。既存の site_section は guide、site_language は ja または en。

- guide_entry_click はトップの検索下（hero）またはフッター（footer）からのクリック。guide_section で区別する。
- guide_link_click はガイドから別ページへの内部リンク選択。guide_section は章、guide_destination は library / finder / score / category / home / language、guide_target は beginner、keys61、example などのリンク識別子。検索文字列や任意のURLは送信しない。
- 公開前に必要に応じてイベントスコープのカスタムディメンション guide_section、guide_destination、guide_target を登録する。「探索」でイベント名を絞り、行に章と移動先、値にイベント数を置く。クリック後の到達は経路データ探索で page_view を確認する。YouTubeや販売先への移動は楽曲詳細で既存の youtube_click / sheet_store_click を使う。
