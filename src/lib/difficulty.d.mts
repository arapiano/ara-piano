type Level = "beginner" | "intermediate" | "advanced";
export function levelFor(item: { stars: number | null; difficulty: Level | "early-intermediate" | null }): Level | null;
export function parseTitle(text: string): {stars:number; raw:string; start:number; end:number; format:string; after:string} | null;
