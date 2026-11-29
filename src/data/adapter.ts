import type { PatchData } from "../types";
import { loadMock } from "./mock";

export interface DataSource { load(): Promise<PatchData[]> }

/** เสียบ API จริงที่นี่: ตั้ง VITE_API_URL ให้คืน PatchData[] (ตามโครงสร้าง JSON ใน spec) */
export const apiSource = (url: string): DataSource => ({
  load: async () => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as PatchData[];
  },
});
export const mockSource: DataSource = { load: loadMock };
const url = import.meta.env.VITE_API_URL as string | undefined;
export const dataSource: DataSource = url ? apiSource(url) : mockSource;
