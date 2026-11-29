import { CONFIG } from "../config";
import type { ItemStat } from "../types";
export const wrColor = (wr: number) => `hsl(${Math.max(0, Math.min(120, (wr - 40) * 6))} 70% 58%)`;

export default function ItemIcon({ item }: { item: ItemStat }) {
  const faded = item.buys < CONFIG.LOW_BUY_ITEM;
  return (
    <div className={`group relative flex w-14 shrink-0 flex-col items-center ${faded ? "opacity-40" : ""}`}>
      <img src={item.icon} alt={item.name} className="h-10 w-10 rounded-md" />
      <span className="text-[11px] tabular-nums" style={{ color: wrColor(item.wr) }}>{item.wr.toFixed(1)}%</span>
      <div className="pointer-events-none absolute bottom-full z-20 mb-1 hidden w-max rounded bg-zinc-900 px-2 py-1 text-xs shadow-lg ring-1 ring-zinc-700 group-hover:block">
        <b>{item.name}</b><br />WR {item.wr.toFixed(1)}% · Buy {item.buyRate.toFixed(1)}% (n={item.buys})
      </div>
    </div>
  );
}
