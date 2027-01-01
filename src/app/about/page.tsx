import AboutPage from "@/app/components/AboutPage";

const title = "ARA PIANOについて | ARA PIANO";
const description = "株式会社ARA PIANOの企業理念、代表挨拶、新本和正のプロフィール・受賞歴、会社概要をご紹介します。";
export const metadata = {
  metadataBase: new URL("https://www.ara-piano.com"),
  title, description,
  openGraph: {title,description,url:"/about",locale:"ja_JP"},
  alternates: {canonical:"/about",languages:{ja:"/about",en:"/en/about"}},
};

export default function Page() {
  return <AboutPage locale="ja" />;
}
