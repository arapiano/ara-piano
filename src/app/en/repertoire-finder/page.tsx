import FinderPage from "@/app/components/FinderPage";

export const metadata = {
  metadataBase: new URL("https://www.ara-piano.com"),
  openGraph: {
    title: "Find Your Next Piece | ARA PIANO Repertoire Finder",
    description: "Find your next piano piece based on a piece you recently learned.",
    url: "/en/repertoire-finder",
    locale: "en_US",
  },
  title: "Find Your Next Piece | ARA PIANO Repertoire Finder",
  description: "Discover your next piano piece by difficulty and genre, starting with a piece you recently learned.",
  alternates: { canonical: "/en/repertoire-finder", languages: { ja: "/repertoire-finder", en: "/en/repertoire-finder" } },
};

export default function Page() {
  return <FinderPage locale="en" />;
}
