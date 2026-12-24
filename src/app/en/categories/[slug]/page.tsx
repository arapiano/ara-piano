import CategoryPage,{available,metadataFor} from "@/app/components/CategoryPage";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return available("en").map(slug=>({slug}))}
export async function generateMetadata({params}:Props){return metadataFor("en",(await params).slug)}
export default async function Page({params}:Props){return <CategoryPage locale="en" slug={(await params).slug}/>}
