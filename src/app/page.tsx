import { homeVideos } from "@/lib/home-videos";
import BrandSite from "./components/BrandSite";

export default function Home() {
  return <BrandSite locale="ja" videos={homeVideos("ja")} />;
}
