// Utils
import { formatMeasure } from "../../../utils";

// Interfaces
import type { ShareBar } from "../../interfaces";

interface ShareSlideProps {
  rows: ShareBar[];
  /** The column heading: "Lane" or "Cashier". */
  title: string;
}

/** The Lanes or Cashiers slide: this week's share of the lines (thick bar) against the usual weeks' share (thin bar). */
const ShareSlide = ({ rows, title }: ShareSlideProps) => (
  <div className="p-3 flex flex-col gap-1">
    <div className="grid grid-cols-[96px_minmax(0,1fr)_44px_56px] gap-2.5 text-[10px] cc-caps-strong pb-1">
      <span>{title}</span>
      <span>this week and its usual weeks</span>
      <span className="text-right">Trans</span>
      <span className="text-right">Total</span>
    </div>
    {rows.map((r) => (
      <div key={r.key} className="grid grid-cols-[96px_minmax(0,1fr)_44px_56px] gap-2.5 items-center py-1.5 border-b border-line_hair text-[12px] text-content">
        <span className="font-medium truncate">{r.label}</span>
        <span className="flex flex-col gap-0.5">
          <span className="relative h-2.5 rounded bg-bkg">
            <span className={`absolute left-0 top-0 bottom-0 rounded ${r.share > 60 ? "bg-red-500" : "bg-brand_navy"}`} style={{ width: `${r.share}%` }} />
          </span>
          <span className="relative h-1.5 rounded bg-bkg">
            <span className="absolute left-0 top-0 bottom-0 rounded bg-brand_navy/40" style={{ width: `${r.usualShare}%` }} />
          </span>
        </span>
        <span className="text-right">{r.trans}</span>
        <span className="text-right font-bold">{formatMeasure(r.total, "amount")}</span>
      </div>
    ))}
    <div className="flex gap-4 text-[11px] text-content/95 pt-1">
      <span className="flex items-center gap-1.5">
        <span className="w-3 h-2 rounded-sm bg-brand_navy" />
        this week
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-3 h-1 rounded-sm bg-brand_navy/40" />
        its usual weeks
      </span>
    </div>
  </div>
);

export default ShareSlide;
