import { describe, expect, it } from "vitest";
import { CONFIG } from "../config";
import { assignTiers, computeStats, fixedTier, groupOf, itemStats, metascore, presence, presenceScore, validateConfig, wrScore, wrShrunk } from "./meta";
import type { HeroStat, PatchData } from "../types";

const K = 20;
describe("shrinkage", () => {
  it("edge cases", () => {
    expect(wrShrunk(0, 0, K)).toBe(50);
    expect(wrShrunk(2, 2, K)).toBeCloseTo(54.55, 2);
    expect(wrShrunk(2, 2, K)).toBeLessThan(100);
    expect(wrShrunk(600, 1000, K)).toBeCloseTo(59.8, 2);
    expect(wrShrunk(0, 2, K)).toBeCloseTo(45.45, 2);
    expect(wrShrunk(2, 2, K) - 50).toBeCloseTo(50 - wrShrunk(0, 2, K), 9);
  });
  it("monotonic toward raw winrate", () => {
    let prevGap = Infinity;
    for (const n of [10, 50, 200, 1000, 10000]) {
      const gap = Math.abs(wrShrunk(n * 0.6, n, K) - 60);
      expect(gap).toBeLessThan(prevGap);
      prevGap = gap;
    }
  });
  it("item baseline", () => {
    expect(itemStats({ name: "x", icon: "", buys: 0, wins: 0 }, 10, 57.3).wr).toBeCloseTo(57.3, 9);
  });
});
describe("wrScore", () => {
  it("maps and clamps", () => {
    expect(wrScore(60)).toBe(100); expect(wrScore(50)).toBe(50); expect(wrScore(40)).toBe(0);
    expect(wrScore(70)).toBe(100); expect(wrScore(30)).toBe(0);
  });
});
describe("presence / metascore", () => {
  it("presenceScore", () => {
    expect(presenceScore(presence(40, 20, 100), 80)).toBe(75);
  });
  it("presenceMax = 0, G = 0", () => {
    const ms = metascore(presenceScore(0, 0), wrScore(50));
    expect(presenceScore(0, 0)).toBe(0);
    expect(Number.isFinite(ms)).toBe(true);
    expect(() => presence(1, 1, 0)).not.toThrow();
    expect(presence(1, 1, 0)).toBe(0);
  });
  it("validates weights", () => {
    expect(() => validateConfig({ ...CONFIG, W_PRESENCE: 0.6, W_WR: 0.5 })).toThrow();
    expect(() => metascore(50, 50, { ...CONFIG, W_PRESENCE: 0.9 })).toThrow();
  });
  it("always within 0-100", () => {
    for (let i = 0; i < 500; i++) {
      const G = Math.floor(Math.random() * 300), picks = Math.floor(Math.random() * 100), bans = Math.floor(Math.random() * 100);
      const wins = Math.floor(Math.random() * (picks + 1));
      const p = presence(picks, bans, G), ms = metascore(presenceScore(p, Math.max(p, Math.random() * 100)), wrScore(wrShrunk(wins, picks)));
      expect(ms).toBeGreaterThanOrEqual(0); expect(ms).toBeLessThanOrEqual(100);
    }
  });
});
describe("grouping", () => {
  it("nodata / low / tiered", () => {
    expect(groupOf(0, 0)).toBe("nodata");
    expect(groupOf(CONFIG.MIN_APPEARANCES - 1, 0)).toBe("low");
    expect(groupOf(2, CONFIG.MIN_APPEARANCES - 2)).toBe("tiered");
  });
  it("presenceMax counts every hero, including low-data ones", () => {
    const mk = (name: string, picks: number, bans: number) => ({ name, icon: "", picks, bans, wins: 0, items: [] });
    const patch: PatchData = { patch: "t", isCurrent: true, totalGames: 100, updatedAt: "", heroes: [mk("A", 3, 1), mk("B", 1, 0)] };
    const [a, b] = computeStats(patch);
    expect(a.group).toBe("low");
    expect(b.presenceScore).toBe(25); // 1 / 4 ของ presenceMax ที่มาจาก A (กลุ่มข้อมูลน้อย)
  });
});
const fake = (metascore: number, group: HeroStat["group"] = "tiered") => ({ name: String(Math.random()), metascore, presence: metascore, group } as HeroStat);
describe("tiers", () => {
  it("fixed boundaries", () => {
    expect(fixedTier(89.99)).toBe("S"); expect(fixedTier(90)).toBe("S+");
    expect(fixedTier(49.99)).toBe("D"); expect(fixedTier(50)).toBe("C");
  });
  it("percentile: 20 heroes -> 1 S+", () => {
    const r = assignTiers(Array.from({ length: 20 }, (_, i) => fake(100 - i * 2)), "percentile");
    expect(r.filter((s) => s.tier === "S+")).toHaveLength(1);
  });
  it("percentile: ties share a tier", () => {
    const r = assignTiers([fake(90), fake(90), ...Array.from({ length: 18 }, (_, i) => fake(80 - i))], "percentile");
    expect(r.filter((s) => s.metascore === 90).every((s) => s.tier === "S+")).toBe(true);
  });
  it("percentile: single eligible hero -> S+; non-tiered excluded", () => {
    const r = assignTiers([fake(10), fake(99, "low"), fake(99, "nodata")], "percentile");
    expect(r[0].tier).toBe("S+"); expect(r[1].tier).toBeUndefined(); expect(r[2].tier).toBeUndefined();
  });
  it("no eligible heroes -> no error", () => {
    const r = assignTiers([fake(50, "nodata"), fake(40, "low")], "percentile");
    expect(r.every((s) => s.tier === undefined)).toBe(true);
  });
});
