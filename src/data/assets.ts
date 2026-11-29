import { HERO_ALIAS_GROUPS, ITEM_ALIAS_GROUPS } from "./aliases";

export const ASSETS_BASE = "https://assets.deadlock-api.com";
export const CACHE_KEY = "dl-assets-v1";
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/** lowercase, & -> and, ตัด "the " นำหน้า, เหลือเฉพาะตัวอักษร/ตัวเลข */
export function normalizeName(s: string): string {
  return s.toLowerCase().replace(/&/g, " and ").trim().replace(/^the\s+/, "").replace(/[^a-z0-9]/g, "");
}

export type ImageIndex = Map<string, string>; // normalized name/class_name -> URL
export interface AssetIndex { heroes: ImageIndex; items: ImageIndex }

const str = (x: unknown): string | undefined => (typeof x === "string" && x ? x : undefined);

// field จาก DeepWiki (HeroImagesV2 / ItemBaseV2) — ยังไม่ได้ยืนยันกับ response จริง รัน scripts/inspect-assets.mjs เพื่อเช็ก
export function pickHeroImage(h: any): string | undefined {
  const im = h?.images ?? {};
  return str(im.icon_hero_card_webp) ?? str(im.icon_hero_card) ?? str(im.selection_image) ?? str(im.icon_image_small);
}
export function pickItemImage(i: any): string | undefined {
  return str(i?.image_webp) ?? str(i?.image);
}

export function buildIndex(rows: unknown, pick: (r: any) => string | undefined): ImageIndex {
  const idx: ImageIndex = new Map();
  if (!Array.isArray(rows)) { console.warn("[assets] unexpected response shape (expected array)"); return idx; }
  for (const r of rows) {
    const url = pick(r);
    if (!url) continue;
    for (const k of [r?.name, r?.class_name]) if (typeof k === "string" && k) idx.set(normalizeName(k), url);
  }
  return idx;
}

function aliasMap(groups: string[][]): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const g of groups) { const ns = g.map(normalizeName); for (const n of ns) m.set(n, ns); }
  return m;
}
const HERO_ALIASES = aliasMap(HERO_ALIAS_GROUPS);
const ITEM_ALIASES = aliasMap(ITEM_ALIAS_GROUPS);
const warned = new Set<string>();

/** คืน URL หรือ undefined (แล้ว warn ครั้งเดียวต่อชื่อ) */
export function resolveImage(idx: ImageIndex, name: string, aliases: Map<string, string[]>, kind = "asset"): string | undefined {
  const n = normalizeName(name);
  for (const k of [n, ...(aliases.get(n) ?? [])]) { const u = idx.get(k); if (u) return u; }
  if (idx.size > 0 && !warned.has(kind + n)) { warned.add(kind + n); console.warn(`[assets] no ${kind} image for "${name}" (normalized: ${n}) — add an alias in src/data/aliases.ts`); }
  return undefined;
}
export const heroImage = (a: AssetIndex | null, name: string) => (a ? resolveImage(a.heroes, name, HERO_ALIASES, "hero") : undefined);
export const itemImage = (a: AssetIndex | null, name: string) => (a ? resolveImage(a.items, name, ITEM_ALIASES, "item") : undefined);

// ---- cache: memory + localStorage (เก็บเฉพาะ map ชื่อ -> URL ไม่เก็บ response ทั้งก้อน) ----
let mem: AssetIndex | null = null;
let inflight: Promise<AssetIndex> | null = null;

function readCache(): AssetIndex | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (Date.now() - c.t > CACHE_TTL_MS) return null;
    return { heroes: new Map(c.heroes), items: new Map(c.items) };
  } catch { return null; }
}
function writeCache(a: AssetIndex) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), heroes: [...a.heroes], items: [...a.items] })); } catch { /* quota/private mode */ }
}
async function getJson(path: string) {
  const r = await fetch(`${ASSETS_BASE}${path}`);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json();
}

export function loadAssets(): Promise<AssetIndex> {
  if (mem) return Promise.resolve(mem);
  const cached = readCache();
  if (cached) return Promise.resolve((mem = cached));
  return (inflight ??= (async () => {
    try {
      const [h, i] = await Promise.all([getJson("/v2/heroes"), getJson("/v2/items")]);
      if (import.meta.env.DEV) console.debug("[assets] sample hero:", Array.isArray(h) ? h[0] : h, "sample item:", Array.isArray(i) ? i[0] : i);
      mem = { heroes: buildIndex(h, pickHeroImage), items: buildIndex(i, pickItemImage) };
      if (mem.heroes.size || mem.items.size) writeCache(mem);
      return mem;
    } catch (e) {
      console.warn("[assets] fetch failed, using initials fallback", e);
      return (mem = { heroes: new Map(), items: new Map() }); // ไม่เขียน cache เพื่อให้ลองใหม่รอบหน้า
    } finally { inflight = null; }
  })());
}
