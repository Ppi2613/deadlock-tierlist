export type Tab = "current" | "previous";
export default function TabSwitcher({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const items: [Tab, string][] = [["current", "แพตปัจจุบัน (Current Patch)"], ["previous", "แพตก่อนหน้า (Previous Patch)"]];
  return (
    <div className="flex gap-1 border-b border-zinc-800" role="tablist">
      {items.map(([k, label]) => (
        <button key={k} role="tab" aria-selected={tab === k} onClick={() => onChange(k)}
          className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px transition-colors ${tab === k ? "border-amber-400 text-amber-300" : "border-transparent text-zinc-400 hover:text-zinc-200"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
