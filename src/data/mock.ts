import type { HeroData, ItemData, PatchData } from "../types";

const HEROES = ["Abrams", "Bebop", "Dynamo", "Grey Talon", "Haze", "Infernus", "Ivy", "Kelvin", "Lady Geist", "Lash",
  "McGinnis", "Mo & Krill", "Paradox", "Pocket", "Seven", "Shiv", "Vindicta", "Viscous", "Warden", "Wraith"];
const ITEMS = ["Extra Charge", "Mystic Burst", "Fleetfoot", "Lifestrike", "Superior Cooldown", "Escalating Resilience",
  "Soul Rebirth", "Spirit Lifesteal", "Knockdown", "Metal Skin", "Leech", "Slowing Hex"];

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const svg = (label: string, hue: number, round: boolean) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='64' height='64' rx='${round ? 32 : 10}' fill='hsl(${hue},45%,32%)'/><text x='32' y='41' font-size='26' font-family='sans-serif' font-weight='700' text-anchor='middle' fill='white'>${label}</text></svg>`)}`;
const initials = (n: string) => n.split(/[ &]+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function build(patch: string, isCurrent: boolean, G: number, seed: number): PatchData {
  const r = rng(seed);
  const heroes: HeroData[] = HEROES.map((name, i) => {
    const pop = i === 3 || i === 17 ? 0 : i === 9 ? 0.02 : i === 12 ? 0.03 : r();
    const skill = r();
    const picks = Math.round(G * pop * 0.55 * (0.85 + r() * 0.3));
    const bans = Math.round(G * pop * 0.45 * (0.8 + r() * 0.4));
    const wins = Math.min(picks, Math.round(picks * (0.5 + (skill - 0.5) * 0.3 + (r() - 0.5) * 0.06)));
    const items: ItemData[] = [...ITEMS].sort(() => r() - 0.5).slice(0, 7).map((n) => {
      const buys = Math.min(picks, Math.round(picks * (0.15 + r() * 0.75)));
      return { name: n, icon: svg(initials(n), (ITEMS.indexOf(n) * 30) % 360, false), buys, wins: Math.min(buys, Math.round(buys * (0.42 + r() * 0.24))) };
    });
    return { name, icon: svg(initials(name), (i * 47) % 360, true), picks, bans, wins, items };
  });
  return { patch, isCurrent, totalGames: G, updatedAt: new Date().toISOString(), heroes };
}

let tick = 0; // จำลอง "แมตช์ใหม่เข้ามา" ทุกครั้งที่ fetch
export const loadMock = async (): Promise<PatchData[]> => [
  build("2026-11-20", true, 120 + 4 * tick++, 7),
  build("2026-10-28", false, 150, 21), // frozen: ไม่เปลี่ยน
];
