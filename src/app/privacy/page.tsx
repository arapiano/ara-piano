import Link from "next/link";
import LibraryHeader from "@/app/components/LibraryHeader";

export const metadata = {
  title: "プライバシーポリシー | ARA PIANO",
  metadataBase: new URL("https://www.ara-piano.com"),
  alternates: { canonical: "/privacy", languages: { ja: "/privacy", en: "/en/privacy" } },
};

export default function Page() {
  return <main lang="ja">
    <LibraryHeader locale="ja" alternatePath="/en/privacy" />
    <article className="privacy-copy">
      <h1>プライバシーポリシー</h1>
      <p>株式会社ARA PIANOが運営する当サイトでは、アクセス解析への同意にかかわらず、楽譜検索やおすすめ機能を利用できます。</p>
      <h2>アクセス解析とCookie</h2>
      <p>同意いただいた場合のみ、サイトの改善のためGoogle Analytics 4を利用します。GoogleにCookie識別子、端末・ブラウザ情報、閲覧ページ、言語、検索の実行、難易度の選択、おすすめの表示、動画や販売サイトへのクリックなどを送信します。GoogleはIPアドレスからおおよその地域を判定します。検索語やお問い合わせの入力内容は解析に送りません。広告のパーソナライズとGoogleシグナルは無効にしています。</p>
      <p>同意の選択と解析Cookieの保存期間は最長180日です。ページ下部の「Cookie設定」でいつでも変更できます。拒否すると以後の計測を停止し、当サイトのGA用Cookieを削除します。すでに処理されたデータは自動で削除されません。詳しくは<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Googleのデータ利用について</a>をご覧ください。</p>
      <h2>サイトの機能と外部サービス</h2>
      <p>同じ曲の再提案を防ぐため、表示済みの楽曲IDをタブのセッション中に保存します。サイトの配信・保護にはVercelを使います。YouTubeのサムネイルや埋め込み動画の表示では、解析への同意とは別にGoogleと通信します。移動先の販売サイトでは各社の方針が適用されます。お問い合わせの氏名・メールアドレス・本文は返信対応のためFormspreeを経由して受け取ります。これらのサービスでは米国など国外で情報を処理することがあります。</p>
      <p>Learning Pathでは、経験・ジャンルの選択と曲ごとの進捗を、サイトデータを消去するまでご利用のブラウザに保存します。同意いただいた場合のみ、選択や練習の開始・再開、ステップの完了を計測します。保存した履歴自体はGoogle Analyticsに送りません。</p>
      <h2>お問い合わせ</h2>
      <p>情報の開示・訂正・削除などのご相談は<Link href="/#contact">お問い合わせフォーム</Link>からご連絡ください。お住まいの地域の個人情報保護機関に相談することもできます。</p>
    </article>
  </main>;
}
