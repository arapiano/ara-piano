import index from "@/data/category-tags.json";
const tags: Record<string,string[]> = index;
export const tagsFor = (id:string)=>tags[id] ?? [];
