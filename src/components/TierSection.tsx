import type { HeroStat } from "../types";
import HeroRow from "./HeroRow";

export default function TierSection({ label, cls, rows, trends }: { label: string; cls: string; rows: HeroStat[]; trends?: Map<string, number> }) {
  return (
    <section className="mb-2 flex overflow-hidden rounded-md border border-zinc-800 bg-zinc-900/60">
      <div className={`flex w-16 shrink-0 items-center justify-center px-1 text-center text-lg font-black md:w-24 ${cls}`}>{label}</div>
      <div className="min-w-0 flex-1 divide-y divide-zinc-800">
        {rows.map((s) => <HeroRow key={s.name} s={s} trend={trends?.get(s.name)} />)}
      </div>
    </section>
  );
}
