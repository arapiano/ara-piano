import FinderPage from "@/app/components/FinderPage";

export const metadata = {
  metadataBase: new URL("https://www.ara-piano.com"),
  openGraph: {
    title: "次の一曲を見つける | ARA PIANO Repertoire Finder",
    description: "最近弾けるようになった曲から、次に練習するピアノ曲を探せます。",
    url: "/repertoire-finder",
    locale: "ja_JP",
  },
  title: "次の一曲を見つける | ARA PIANO Repertoire Finder",
  description: "最近弾けるようになった曲から、難易度やジャンルに合わせて次に弾くピアノ曲を無料で探せます。",
  alternates: { canonical: "/repertoire-finder", languages: { ja: "/repertoire-finder", en: "/en/repertoire-finder" } },
};

export default function Page() {
  return <FinderPage locale="ja" />;
}
