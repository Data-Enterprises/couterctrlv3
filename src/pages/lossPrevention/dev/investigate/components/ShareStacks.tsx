// Utils
import { SEG_CLASS } from "../utils/cells";

// Interfaces
import type { ShareSeg } from "../interfaces";

interface ShareStacksProps {
  title: string;
  stores: { name: string; mine: boolean; segs: ShareSeg[] }[];
}

/** One bar per store, split by who rang the events: its top two and everyone else, each store in its own grey box. */
const ShareStacks = ({ title, stores }: ShareStacksProps) => (
  <div className="flex flex-col gap-2 min-w-0">
    <span className="cc-caps text-[10px]">{title}</span>
    {stores.map((s) => (
      <div key={s.name} className="rounded-md bg-bkg px-3.5 py-2.5 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className={`w-2.5 h-2.5 rounded-full ${s.mine ? "bg-store_open" : "bg-store_compare"}`} />
          <span className="text-[12px] font-bold text-content truncate">{s.name}</span>
        </div>
        <div className="flex h-6 rounded-sm overflow-hidden bg-fill_track">
          {s.segs.map((g) => (
            <span
              key={g.tone}
              className={`h-full flex items-center px-1.5 text-[11px] font-semibold whitespace-nowrap overflow-hidden ${SEG_CLASS[g.tone]} ${g.tone === "rest" ? "text-content" : "text-custom-white"}`}
              style={{ width: `${g.pct}%` }}
              title={g.label}
            >
              {g.pct >= 12 ? g.label : ""}
            </span>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default ShareStacks;
