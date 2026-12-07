// Hooks
import { useMemo, useState } from "react";
import { useLossPreventionCtx, useSlideRail } from "../../hooks";

// Utils
import { downloadCsv, rowsToCsv } from "../../../../../utils/csvExport";
import { formatMeasure } from "../../utils";
import { csvName, itemsTable } from "../../utils/csv";

// Interfaces
import type { ItemRow } from "../../interfaces";

// Components
import ItemLine from "../components/ItemLine";
import { ArrowDownTrayIcon, XMarkIcon } from "@heroicons/react/20/solid";

interface ItemsRailProps {
  title: string;
  items: ItemRow[];
  onClose: () => void;
}

/** Show all items: a rail that slides over the detail with every item on the exception lines, a search, type chips and a CSV of the items showing. */
const ItemsRail = ({ title, items, onClose }: ItemsRailProps) => {
  const { typeFilter, pickedDay, params, selectedStoreNumber } = useLossPreventionCtx();
  const { shown, close } = useSlideRail(onClose);
  const [query, setQuery] = useState<string>("");
  const [type, setType] = useState<string>("all");
  const types = useMemo(() => [...new Set(items.map((i) => i.type))].sort(), [items]);
  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) => (type === "all" || i.type === type) && (!q || i.label.toLowerCase().includes(q) || i.upc.includes(q)),
  );
  const qty = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.total, 0);
  const exportItems = () => {
    const { head, rows } = itemsTable(visible);
    const name = csvName(`${selectedStoreNumber} ${title}`, type === "all" ? typeFilter : type, pickedDay ?? params.lpEnd, "items");
    downloadCsv(rowsToCsv(head, rows), name);
  };

  return (
    <div
      className={`absolute top-0 right-0 bottom-0 w-[520px] max-w-full bg-custom-white border-l-2 border-brand_navy/25 shadow-rail flex flex-col z-10 transition-transform duration-200 ease-out motion-reduce:transition-none ${
        shown ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="flex items-start gap-2 px-3.5 py-2.5 border-b border-brand_navy/15 flex-shrink-0">
        <span className="flex-1 min-w-0 flex flex-col">
          <span className="text-[13px] font-bold text-content truncate">{title} | items on the exceptions</span>
          <span className="text-[11.5px] text-content/95">
            {items.length} items | qty {Math.round(qty)} | {formatMeasure(total, "amount")}
          </span>
        </span>
        <button
          aria-label="Export items"
          title="Export CSV"
          onClick={exportItems}
          disabled={!visible.length}
          className="cc-btn-outline w-7 h-7 flex items-center justify-center p-0"
        >
          <ArrowDownTrayIcon className="w-4 h-4" />
        </button>
        <button aria-label="Close items" onClick={close} className="cc-btn-outline w-7 h-7 flex items-center justify-center p-0">
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>
      <div className="flex items-center gap-1.5 px-3.5 py-2 bg-fill_muted border-b border-line_hair flex-shrink-0 flex-wrap">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search item or UPC…"
          className="cc-field-sm text-[11.5px] w-[160px]"
        />
        {["all", ...types].map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${
              type === t ? "bg-brand_navy text-custom-white border-brand_navy" : "bg-custom-white text-content border-line_field"
            }`}
          >
            {t === "all" ? `All ${items.length}` : `${t} ${items.filter((i) => i.type === t).length}`}
          </button>
        ))}
      </div>
      <div className="px-3.5 py-1.5 grid grid-cols-[minmax(0,1fr)_72px_40px_64px_84px] gap-2 text-[10.5px] cc-caps-strong bg-fill_soft border-b border-line_hair flex-shrink-0">
        <span>Item</span>
        <span>Type</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Total</span>
        <span className="text-right">Usual qty</span>
      </div>
      <div className="cc-scroll px-3.5">
        {visible.map((i) => (
          <ItemLine key={i.key} item={i} total={formatMeasure(i.total, "amount")} withType markNew />
        ))}
      </div>
      <div className="px-3.5 py-2 border-t border-brand_navy/15 text-[11.5px] text-content/95 flex-shrink-0">
        Red: not on these exceptions in the usual weeks
      </div>
    </div>
  );
};

export default ItemsRail;
