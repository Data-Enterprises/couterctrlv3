// Interfaces
import type { BarRow } from "../interfaces";

interface PairBarsProps {
  title: string;
  keys: { label: string; tone: "mine" | "theirs" | "tick" }[];
  firstHead: string;
  lastHead?: string;
  rows: BarRow[];
  note?: string;
}

/**
 * Bars in rows: this side's bar over the other side's, both against the widest, the figure beside each. The row that
 * stands out takes the red bar; a usual, where there is one, is a line across the bar.
 */
const PairBars = ({ title, keys, firstHead, lastHead, rows, note }: PairBarsProps) => {
  const max = Math.max(1e-9, ...rows.flatMap((r) => [r.a, r.b ?? 0, r.tick ?? 0]));
  const w = (v: number) => `${Math.max(0, (v / max) * 100)}%`;
  return (
    <div className="flex flex-col min-w-0">
      <div className="flex items-center gap-3 mb-2 flex-wrap">
        <span className="cc-caps text-[10px]">{title}</span>
        <span className="ml-auto flex items-center gap-3 flex-wrap">
          {keys.map((k) => (
            <span key={k.label} className="flex items-center gap-1.5 text-[11px] text-content/95">
              {k.tone === "tick" ? (
                <span className="w-0.5 h-3 bg-brand_navy" />
              ) : (
                <span className={`w-2.5 h-2.5 rounded-sm ${k.tone === "mine" ? "bg-store_open" : "bg-store_compare"}`} />
              )}
              {k.label}
            </span>
          ))}
        </span>
      </div>
      <div className="grid grid-cols-[110px_minmax(0,1fr)_64px] gap-x-3 pb-1 border-b border-brand_navy/15 cc-caps text-[10px]">
        <span>{firstHead}</span>
        <span />
        <span className="text-right">{lastHead ?? ""}</span>
      </div>
      {rows.map((r) => (
        <div key={r.label + (r.sub ?? "")} className="grid grid-cols-[110px_minmax(0,1fr)_64px] gap-x-3 items-center py-1.5 border-b border-line_hair last:border-b-0">
          <span className="min-w-0">
            <span className={`block text-[12px] truncate ${r.hot ? "font-bold text-content" : "text-content"}`}>{r.label}</span>
            {r.sub && <span className="block text-[11px] text-content/95 truncate">{r.sub}</span>}
          </span>
          <span className="flex flex-col gap-1 min-w-0">
            <span className="relative flex items-center gap-2">
              <span className="relative flex-1 h-2.5 rounded-sm bg-fill_track">
                <span className={`absolute inset-y-0 left-0 rounded-sm ${r.hot ? "bg-red-500" : "bg-store_open"}`} style={{ width: w(r.a) }} />
                {r.tick !== undefined && <span className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-brand_navy" style={{ left: w(r.tick) }} />}
              </span>
              <span className={`w-14 text-right text-[11.5px] tabular-nums ${r.hot ? "font-bold text-delta_negative_text" : "text-content"}`}>{r.aText}</span>
            </span>
            {r.b !== undefined && (
              <span className="flex items-center gap-2">
                <span className="relative flex-1 h-2.5 rounded-sm bg-fill_track">
                  <span className="absolute inset-y-0 left-0 rounded-sm bg-store_compare" style={{ width: w(r.b) }} />
                </span>
                <span className="w-14 text-right text-[11.5px] tabular-nums text-content/95">{r.bText}</span>
              </span>
            )}
          </span>
          <span className="text-right text-[12px] tabular-nums text-content">{r.extra ?? ""}</span>
        </div>
      ))}
      {note && <p className="mt-2 text-[12px] leading-snug text-content/95">{note}</p>}
    </div>
  );
};

export default PairBars;
