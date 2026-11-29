import { CONFIG, type Config } from "../config";
import type { Group, HeroStat, ItemData, ItemStat, Mode, PatchData, Tier } from "../types";

export const clamp = (x: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, x));

export function validateConfig(c: Config = CONFIG) {
  if (Math.abs(c.W_PRESENCE + c.W_WR - 1) > 1e-9) throw new Error("W_PRESENCE + W_WR must equal 1");
}
export function wrShrunk(wins: number, picks: number, k = CONFIG.SHRINK_K) {
  const d = picks + k;
  return d > 0 ? ((wins + k * 0.5) / d) * 100 : 50;
}
export const wrScore = (w: number, scale = CONFIG.WR_SCALE) => clamp(50 + scale * (w - 50));
export const presence = (picks: number, bans: number, G: number) => (G > 0 ? clamp(((picks + bans) / G) * 100) : 0);
export const presenceScore = (p: number, max: number) => (max > 0 ? clamp((100 * p) / max) : 0);
export function metascore(ps: number, ws: number, c: Config = CONFIG) {
  validateConfig(c);
  return clamp(c.W_PRESENCE * ps + c.W_WR * ws);
}
export function itemStats(it: ItemData, picks: number, baseline: number, c: Config = CONFIG): ItemStat {
  const k = c.SHRINK_K_ITEM;
  const d = it.buys + k;
  return { ...it, wr: d > 0 ? ((it.wins + (k * baseline) / 100) / d) * 100 : baseline, buyRate: picks > 0 ? (it.buys / picks) * 100 : 0 };
}
export function groupOf(picks: number, bans: number, c: Config = CONFIG): Group {
  const n = picks + bans;
  return n === 0 ? "nodata" : n < c.MIN_APPEARANCES ? "low" : "tiered";
}

/** presenceMax นับจากตัวละครทุกตัวในแพต (รวมกลุ่มไม่ขึ้นเทียร์) */
export function computeStats(p: PatchData, c: Config = CONFIG): HeroStat[] {
  validateConfig(c);
  const G = p.totalGames;
  const pres = p.heroes.map((h) => presence(h.picks, h.bans, G));
  const max = Math.max(0, ...pres);
  return p.heroes.map((h, i) => {
    const wr = wrShrunk(h.wins, h.picks, c.SHRINK_K);
    const ps = presenceScore(pres[i], max);
    const ws = wrScore(wr, c.WR_SCALE);
    return {
      name: h.name, icon: h.icon, picks: h.picks, bans: h.bans, wins: h.wins,
      presence: pres[i], presenceScore: ps, wr, wrScore: ws, metascore: metascore(ps, ws, c),
      pickRate: G > 0 ? (h.picks / G) * 100 : 0, banRate: G > 0 ? (h.bans / G) * 100 : 0,
      group: groupOf(h.picks, h.bans, c),
      items: [...h.items].sort((a, b) => b.buys - a.buys).slice(0, c.TOP_ITEMS).map((it) => itemStats(it, h.picks, wr, c)),
    };
  });
}

export function fixedTier(score: number, c: Config = CONFIG): Tier {
  for (const [t, min] of c.FIXED_CUTS) if (score >= min) return t as Tier;
  return "D";
}

/** จัดเทียร์เฉพาะกลุ่ม "tiered"; กลุ่มอื่นไม่มี tier */
export function assignTiers(stats: HeroStat[], mode: Mode, c: Config = CONFIG): HeroStat[] {
  const out = stats.map((s) => ({ ...s, tier: undefined as Tier | undefined }));
  const e = out.filter((s) => s.group === "tiered").sort((a, b) => b.metascore - a.metascore || b.presence - a.presence);
  if (mode === "fixed") {
    e.forEach((s) => (s.tier = fixedTier(s.metascore, c)));
    return out;
  }
  const caps = c.PERCENTILE_CUTS.map(([t, p]) => [t, Math.ceil(e.length * p - 1e-9)] as [string, number]);
  let prevScore = NaN;
  let prevTier: Tier = "D";
  e.forEach((s, i) => {
    if (s.metascore !== prevScore) {
      const hit = caps.find(([, cap]) => i < cap);
      prevTier = (hit ? hit[0] : "D") as Tier; // คะแนนเท่ากัน -> ใช้เทียร์ของตัวแรกในกลุ่ม
      prevScore = s.metascore;
    }
    s.tier = prevTier;
  });
  return out;
}

/** ผลต่าง metascore เทียบแพตก่อน (เฉพาะตัวที่ขึ้นเทียร์ได้ทั้งสองแพต) */
export function trendMap(cur: HeroStat[], prev: HeroStat[]) {
  const pm = new Map(prev.filter((s) => s.group === "tiered").map((s) => [s.name, s.metascore]));
  const m = new Map<string, number>();
  cur.filter((s) => s.group === "tiered").forEach((s) => pm.has(s.name) && m.set(s.name, s.metascore - pm.get(s.name)!));
  return m;
}
export const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
