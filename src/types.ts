export interface ItemData { name: string; icon: string; buys: number; wins: number }
export interface HeroData { name: string; icon: string; picks: number; bans: number; wins: number; items: ItemData[] }
export interface PatchData { patch: string; isCurrent: boolean; totalGames: number; updatedAt: string; heroes: HeroData[] }
export type Tier = "S+" | "S" | "A" | "B" | "C" | "D";
export type Group = "tiered" | "nodata" | "low";
export type Mode = "percentile" | "fixed";
export interface ItemStat extends ItemData { wr: number; buyRate: number }
export interface HeroStat {
  name: string; icon: string; picks: number; bans: number; wins: number;
  presence: number; presenceScore: number; wr: number; wrScore: number; metascore: number;
  pickRate: number; banRate: number; group: Group; tier?: Tier; items: ItemStat[];
}
