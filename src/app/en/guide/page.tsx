import PracticeGuide from "@/app/components/PracticeGuide";

const title = "Practice Guide | ARA PIANO";
const description = "Learn to follow a piano video, slow it down, and find sheet music for your level and keyboard.";
export const metadata = {
  metadataBase: new URL("https://www.ara-piano.com"),
  title, description,
  openGraph: {title,description,url:"/en/guide",locale:"en_US"},
  alternates: {canonical:"/en/guide",languages:{ja:"/guide",en:"/en/guide"}},
};

export default function Page() {
  return <PracticeGuide locale="en" />;
}
