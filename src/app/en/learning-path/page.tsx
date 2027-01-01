import LearningPage from "../../components/LearningPage";
export const metadata = {title:"Learning Path | ARA PIANO",
  description:"Choose a piece for your level and practice in five steps with ARA PIANO videos. Free beta, no sign-up required.",
  metadataBase:new URL("https://www.ara-piano.com"),
  alternates:{canonical:"/en/learning-path",languages:{ja:"/learning-path",en:"/en/learning-path"}}
};
export default function Page(){return <LearningPage locale="en"/>}
