import LearningPage from "../components/LearningPage";
export const metadata = {title:"練習を始める | ARA PIANO Learning Path",
  description:"ピアノの経験と好きな音楽から一曲を選び、演奏動画と一緒に5ステップで練習。登録不要の無料ベータ版です。",
  metadataBase:new URL("https://www.ara-piano.com"),
  alternates:{canonical:"/learning-path",languages:{ja:"/learning-path",en:"/en/learning-path"}}
};
export default function Page(){return <LearningPage locale="ja"/>}
