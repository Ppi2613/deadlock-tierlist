import { useState } from "react";
import type { HeroStat } from "../types";
import { median } from "../lib/meta";
import { useAssets } from "../data/useAssets";

export default function ScatterChart({ stats }: { stats: HeroStat[] }) {
  const pts = stats.filter((s) => s.group === "tiered");
  const { hero } = useAssets();
  const [hover, setHover] = useState<HeroStat | null>(null);
  if (!pts.length) return <p className="text-sm text-zinc-500">ยังไม่มีตัวละครที่ขึ้นเทียร์ได้</p>;
  const W = 720, H = 420, P = 44;
  const xMax = Math.max(...pts.map((p) => p.presence)) * 1.1 || 1;
  const yMin = Math.min(48, ...pts.map((p) => p.wr)) - 1, yMax = Math.max(52, ...pts.map((p) => p.wr)) + 1;
  const X = (v: number) => P + (v / xMax) * (W - 2 * P);
  const Y = (v: number) => H - P - ((v - yMin) / (yMax - yMin)) * (H - 2 * P);
  const mx = X(median(pts.map((p) => p.presence))), my = Y(50);
  const q = (x: number, y: number, t: string, a: "start" | "end") => <text x={x} y={y} textAnchor={a} className="fill-zinc-500 text-[11px]">{t}</text>;
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[560px] w-full rounded-md border border-zinc-800 bg-zinc-900/60">
        <line x1={mx} x2={mx} y1={P / 2} y2={H - P} stroke="#52525b" strokeDasharray="4" />
        <line x1={P} x2={W - P / 2} y1={my} y2={my} stroke="#52525b" strokeDasharray="4" />
        {q(W - P, P / 2 + 8, "ฮิตและชนะ", "end")}{q(W - P, H - P - 6, "ฮิตแต่แพ้ (overrated)", "end")}
        {q(P + 4, P / 2 + 8, "ชนะแต่ไม่ค่อยมีคนเล่น (hidden pick)", "start")}{q(P + 4, H - P - 6, "ไม่ฮิต", "start")}
        <text x={W / 2} y={H - 8} textAnchor="middle" className="fill-zinc-400 text-[11px]">Presence %</text>
        <text x={12} y={H / 2} transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle" className="fill-zinc-400 text-[11px]">WR (shrunk) %</text>
        {pts.map((p) => (
          <g key={p.name} onMouseEnter={() => setHover(p)} onMouseLeave={() => setHover(null)}>
            <clipPath id={`c-${p.name.replace(/\W/g, "")}`}><circle cx={X(p.presence)} cy={Y(p.wr)} r={14} /></clipPath>
            <image href={hero(p.name) ?? p.icon} preserveAspectRatio="xMidYMin slice" x={X(p.presence) - 14} y={Y(p.wr) - 14} width={28} height={28} clipPath={`url(#c-${p.name.replace(/\W/g, "")})`} />
            <circle cx={X(p.presence)} cy={Y(p.wr)} r={14} fill="none" stroke="#fbbf24" strokeWidth={1.5} />
          </g>
        ))}
        {hover && (() => {
          const x = Math.min(X(hover.presence) + 18, W - 170), y = Math.max(Y(hover.wr) - 30, 4);
          return (
            <g pointerEvents="none">
              <rect x={x} y={y} width={160} height={74} rx={6} fill="#18181b" stroke="#52525b" />
              <text x={x + 8} y={y + 16} className="fill-white text-[12px] font-bold">{hover.name} ({hover.tier ?? "—"})</text>
              <text x={x + 8} y={y + 33} className="fill-zinc-300 text-[11px]">Presence {hover.presence.toFixed(1)}% · WR {hover.wr.toFixed(1)}%</text>
              <text x={x + 8} y={y + 50} className="fill-zinc-300 text-[11px]">Picks {hover.picks} · Bans {hover.bans}</text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
