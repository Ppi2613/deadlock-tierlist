import type { HeroStat } from "../types";
import ItemIcon, { wrColor } from "./ItemIcon";

export default function HeroRow({ s, trend }: { s: HeroStat; trend?: number }) {
  const nodata = s.group === "nodata";
  const f = (x: number) => x.toFixed(1);
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 md:flex-nowrap ${s.group !== "tiered" ? "opacity-70" : ""}`}>
      <div className="flex w-44 items-center gap-2">
        <img src={s.icon} alt="" className="h-10 w-10 rounded-full" />
        <span className="font-medium">{s.name}</span>
      </div>
      <div className="w-20 tabular-nums">
        {nodata ? "—" : f(s.metascore)}
        {trend !== undefined && Math.abs(trend) >= 0.05 && (
          <span className={`ml-1 text-xs ${trend > 0 ? "text-emerald-400" : "text-rose-400"}`}>{trend > 0 ? "▲" : "▼"}{Math.abs(trend).toFixed(1)}</span>
        )}
      </div>
      <div className="w-24 tabular-nums">
        {nodata ? "—" : <><span style={{ color: wrColor(s.wr) }}>{f(s.wr)}%</span> <span className="text-xs text-zinc-500">n={s.picks}</span></>}
      </div>
      <div className="w-14 tabular-nums">{f(s.pickRate)}%</div>
      <div className="w-14 tabular-nums">{f(s.banRate)}%</div>
      <div className="flex w-full gap-2 overflow-x-auto pt-4 pb-1 md:w-auto md:flex-1 md:pt-4">
        {s.items.map((it) => <ItemIcon key={it.name} item={it} />)}
      </div>
    </div>
  );
}
