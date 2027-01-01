import AboutPage from "@/app/components/AboutPage";

const title = "About | ARA PIANO";
const description = "Our philosophy, a message from Kazumasa Aramoto, his profile and awards, and company information.";
export const metadata = {
  metadataBase: new URL("https://www.ara-piano.com"),
  title, description,
  openGraph: {title,description,url:"/en/about",locale:"en_US"},
  alternates: {canonical:"/en/about",languages:{ja:"/about",en:"/en/about"}},
};

export default function Page() {
  return <AboutPage locale="en" />;
}
