import { useCallback, useEffect, useMemo, useState } from "react";
import { CONFIG } from "./config";
import { dataSource } from "./data/adapter";
import { assignTiers, computeStats, trendMap } from "./lib/meta";
import type { HeroStat, Mode, PatchData, Tier } from "./types";
import TabSwitcher, { type Tab } from "./components/TabSwitcher";
import TierSection from "./components/TierSection";
import ScatterChart from "./components/ScatterChart";

const TIERS: Tier[] = ["S+", "S", "A", "B", "C", "D"];
const TIER_CLS: Record<Tier, string> = {
  "S+": "bg-gradient-to-br from-yellow-300 to-red-600 text-black", S: "bg-orange-500 text-black", A: "bg-yellow-400 text-black",
  B: "bg-green-500 text-black", C: "bg-sky-500 text-black", D: "bg-zinc-600 text-white",
};
type Key = "metascore" | "wr" | "pick" | "ban" | "name";
const COLS: [Key, string, string][] = [["name", "ตัวละคร", "w-48"], ["metascore", "Meta", "w-20"], ["wr", "WR %", "w-24"], ["pick", "Pick %", "w-14"], ["ban", "Ban %", "w-14"]];

export default function App() {
  const [patches, setPatches] = useState<PatchData[]>([]);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("current");
  const [mode, setMode] = useState<Mode>("percentile");
  const [hideEmpty, setHideEmpty] = useState(false);
  const [q, setQ] = useState("");
  const [key, setKey] = useState<Key>("metascore");
  const [dir, setDir] = useState<1 | -1>(-1);

  const load = useCallback(async () => {
    try { setPatches(await dataSource.load()); setErr(""); } catch (e) { setErr(String(e)); }
  }, []);
  useEffect(() => {
    load();
    const id = setInterval(load, CONFIG.REFRESH_MINUTES * 60_000);
    return () => clearInterval(id);
  }, [load]);

  // แยกแพตตาม flag isCurrent / patch version -> แพตใหม่ออกมาแล้วตัวเก่าตกเป็น previous เอง
  const sorted = [...patches].sort((a, b) => b.patch.localeCompare(a.patch));
  const curP = sorted.find((p) => p.isCurrent) ?? sorted[0];
  const prevP = sorted.find((p) => p !== curP);
  const cur = useMemo(() => (curP ? assignTiers(computeStats(curP), mode) : []), [curP, mode]);
  const prev = useMemo(() => (prevP ? assignTiers(computeStats(prevP), mode) : []), [prevP, mode]);
  const trends = useMemo(() => trendMap(cur, prev), [cur, prev]);

  const patch = tab === "current" ? curP : prevP;
  const stats = tab === "current" ? cur : prev;
  const val = (s: HeroStat) => (key === "name" ? s.name : key === "wr" ? s.wr : key === "pick" ? s.pickRate : key === "ban" ? s.banRate : s.metascore);
  const sortRows = (rows: HeroStat[]) =>
    [...rows].sort((a, b) => {
      const x = val(a), y = val(b);
      const d = typeof x === "string" ? x.localeCompare(y as string) * -dir : ((x as number) - (y as number)) * dir;
      return d || b.presence - a.presence;
    });
  const shown = stats.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));
  const clickCol = (k: Key) => (k === key ? setDir((d) => (d === 1 ? -1 : 1)) : (setKey(k), setDir(k === "name" ? 1 : -1)));

  if (!patch) return <p className="p-6 text-zinc-400">{err || "กำลังโหลด..."}</p>;
  const lowRows = sortRows(shown.filter((s) => s.group === "low"));
  const noRows = sortRows(shown.filter((s) => s.group === "nodata"));

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="text-2xl font-black tracking-tight text-amber-300">Deadlock Night Shift Meta Tier List</h1>
      <TabSwitcher tab={tab} onChange={setTab} />
      <div className="my-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-400">
        <span>แพต {patch.patch} · G = <b className="text-zinc-200">{patch.totalGames}</b> เกม · ขั้นต่ำ {CONFIG.MIN_APPEARANCES} ครั้ง (pick+ban)</span>
        {tab === "current" ? (
          <span>Last updated {new Date(patch.updatedAt).toLocaleTimeString("th-TH")} · refresh ทุก {CONFIG.REFRESH_MINUTES} นาที <button onClick={load} className="ml-1 underline">รีเฟรช</button></span>
        ) : <span>ข้อมูลคงที่ (frozen)</span>}
        {err && <span className="text-rose-400">โหลดไม่สำเร็จ: {err}</span>}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาตัวละคร" className="rounded bg-zinc-900 px-3 py-1.5 ring-1 ring-zinc-700" />
        <label className="flex items-center gap-1">โหมดเทียร์
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)} className="rounded bg-zinc-900 px-2 py-1 ring-1 ring-zinc-700">
            <option value="percentile">Percentile</option><option value="fixed">Fixed</option>
          </select>
        </label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={hideEmpty} onChange={(e) => setHideEmpty(e.target.checked)} />ซ่อนเทียร์ว่าง</label>
        <select value={key} onChange={(e) => setKey(e.target.value as Key)} className="rounded bg-zinc-900 px-2 py-1 ring-1 ring-zinc-700 md:hidden">
          {COLS.map(([k, l]) => <option key={k} value={k}>เรียงตาม {l}</option>)}
        </select>
      </div>

      <div className="mb-1 hidden gap-3 pl-[8.5rem] pr-3 text-xs text-zinc-500 md:flex">
        {COLS.map(([k, l, w]) => (
          <button key={k} onClick={() => clickCol(k)} className={`${w} text-left hover:text-zinc-200 ${k === key ? "text-amber-300" : ""}`}>{l}{k === key ? (dir === -1 ? " ↓" : " ↑") : ""}</button>
        ))}
        <span>Item ที่ออกบ่อย (WR)</span>
      </div>

      {TIERS.map((t) => {
        const rows = sortRows(shown.filter((s) => s.tier === t));
        return hideEmpty && !rows.length ? null : <TierSection key={t} label={t} cls={TIER_CLS[t]} rows={rows} trends={tab === "current" ? trends : undefined} />;
      })}
      {lowRows.length > 0 && <TierSection label="ข้อมูลน้อย" cls="bg-zinc-700 text-xs text-zinc-300" rows={lowRows} />}
      {noRows.length > 0 && <TierSection label="ไม่มีข้อมูล" cls="bg-zinc-800 text-xs text-zinc-400" rows={noRows} />}

      <h2 className="mt-6 mb-2 text-lg font-bold">Scatter: Presence × WR</h2>
      <ScatterChart stats={stats} />

      <details className="mt-6 rounded-md border border-zinc-800 bg-zinc-900/60 p-3 text-sm text-zinc-300">
        <summary className="cursor-pointer font-semibold">วิธีคำนวณ Meta Score</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>presence = (picks + bans) / G × 100</li>
          <li>presenceScore = 100 × presence / presenceMax (presenceMax นับจากตัวละครทุกตัวในแพต)</li>
          <li>wrShrunk = (wins + {CONFIG.SHRINK_K}×0.5) / (picks + {CONFIG.SHRINK_K}) × 100</li>
          <li>wrScore = clamp(50 + {CONFIG.WR_SCALE} × (wrShrunk − 50), 0, 100)</li>
          <li>metascore = {CONFIG.W_PRESENCE} × presenceScore + {CONFIG.W_WR} × wrScore</li>
          <li>Item WR ใช้ baseline = wrShrunk ของตัวละคร (k = {CONFIG.SHRINK_K_ITEM}); buyRate = buys / picks</li>
          <li>Percentile: S+ 5% · S 15% · A 35% · B 60% · C 85% · D ที่เหลือ (เฉพาะตัวที่ pick+ban ≥ {CONFIG.MIN_APPEARANCES}; คะแนนเท่ากันอยู่เทียร์เดียวกัน)</li>
        </ol>
      </details>
    </main>
  );
}
