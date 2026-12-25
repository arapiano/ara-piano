import { homeVideos } from "@/lib/home-videos";
import BrandSite from "../components/BrandSite";

export default function EnglishHome() {
  return <BrandSite locale="en" videos={homeVideos("en")} />;
}
