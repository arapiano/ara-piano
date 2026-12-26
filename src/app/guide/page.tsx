import PracticeGuide from "@/app/components/PracticeGuide";

const title = "使い方・練習ガイド | ARA PIANO";
const description = "アラちゃんと一緒に、演奏動画の見方や片手ずつの練習、難易度や鍵盤数に合う楽譜の探し方を確認しましょう。";
export const metadata = {
  metadataBase: new URL("https://www.ara-piano.com"),
  title, description,
  openGraph: {title,description,url:"/guide",locale:"ja_JP"},
  alternates: {canonical:"/guide",languages:{ja:"/guide",en:"/en/guide"}},
};

export default function Page() {
  return <PracticeGuide locale="ja" />;
}
