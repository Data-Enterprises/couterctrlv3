// Hooks
import { useMemo, useState } from "react";
import { useTriStateSort } from "../../../../../utils/useTriStateSort";
import { useLossPreventionCtx } from "../../hooks";

// Utils
import { PERF_SORT_HEADER } from "../../../../../components-dev/utils";
import { signedMeasure } from "../../utils";
import { BAND_LABEL, BAND_ORDER, BAND_TONE, BAND_WHY, barCeiling, byBand, SHARE_COLS } from "../utils";

// Interfaces
import type { ShareBand, ShareRow as ShareRowData } from "../../interfaces";
import type { ShareSortCol } from "../interfaces";

// Components
import SortHeader from "../../../../../components-dev/SortHeader";
import ShareRail from "./ShareRail";
import ShareRow from "./ShareRow";

interface ShareBalanceProps {
  rows: ShareRowData[];
  threshold: number;
  onOpenStore: (key: string) => void;
}

/** Each store's share of the group's exceptions against the share it usually takes, with the band filters,
 *  and the rail for the picked store. A larger share is the bad direction here. */
const ShareBalance = ({ rows, threshold, onOpenStore }: ShareBalanceProps) => {
  const { metric } = useLossPreventionCtx();
  const [band, setBand] = useState<ShareBand | null>(null);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const { sort, handleSort, applySort } = useTriStateSort<ShareSortCol>();

  const ordered = useMemo(() => byBand(rows), [rows]);
  const visible = applySort(
    ordered.filter((r) => band === null || r.band === band),
    (r, col) => (col === "share" ? r.share : col === "change" ? r.change : r.worth),
  );
  // The rail opens on the store whose share grew the most until another is picked.
  const picked = rows.find((r) => r.key === pickedKey) ?? ordered[0] ?? null;
  const ceiling = barCeiling(rows);
  const counts = (b: ShareBand) => rows.filter((r) => r.band === b).length;

  if (rows.length < 2) return null;

  return (
    <div data-help="share-balance" className="flex-1 min-h-0 flex flex-col">
      <div className="flex items-center gap-2 px-4 py-2 flex-shrink-0">
        <span className="text-[14px] font-semibold text-content flex-shrink-0">Each store&rsquo;s share of group exceptions</span>
        {BAND_ORDER.map((b) => (
          <button
            key={b}
            onClick={() => setBand((cur) => (cur === b ? null : b))}
            title={BAND_WHY[b]}
            className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full transition-shadow ${BAND_TONE[b].pill} ${
              band === b ? "ring-2 ring-content/25 shadow-sm" : ""
            }`}
          >
            {BAND_LABEL[b]} ({counts(b)})
          </button>
        ))}
      </div>

      <div className="px-4 pb-3 flex-1 min-h-0 flex flex-col">
        <div className="flex gap-3 flex-1 min-h-0">
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="grid items-end gap-2 px-1 pb-1 flex-shrink-0 border-b border-brand_navy/15" style={{ gridTemplateColumns: SHARE_COLS }}>
              <span className={PERF_SORT_HEADER}>Store</span>
              <span className="text-[11px] font-semibold text-content/95 truncate">share against its usual</span>
              <SortHeader col="share" label="Share" sort={sort} onSort={handleSort} className={`${PERF_SORT_HEADER} w-full justify-end`} />
              <SortHeader col="change" label="Change" sort={sort} onSort={handleSort} className={`${PERF_SORT_HEADER} w-full justify-end`} />
              <SortHeader col="worth" label="Worth" sort={sort} onSort={handleSort} className={`${PERF_SORT_HEADER} w-full justify-end`} />
            </div>

            <div className="cc-scroll">
              {visible.map((r) => (
                <ShareRow
                  key={r.key}
                  row={r}
                  ceiling={ceiling}
                  worth={signedMeasure(r.worth, metric)}
                  selected={picked?.key === r.key}
                  onPick={() => setPickedKey(r.key)}
                />
              ))}
            </div>

            <div className="flex items-center gap-3.5 pt-2 flex-shrink-0 text-[11px] text-content/95">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-2 rounded-sm bg-brand_navy" />
                its share this week
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-0.5 h-3 bg-content" />
                the share it usually takes
              </span>
              <span>bars run 0–{ceiling}% of group exceptions</span>
            </div>
          </div>

          {picked && <ShareRail key={picked.key} row={picked} threshold={threshold} onOpenStore={() => onOpenStore(picked.key)} />}
        </div>
      </div>
    </div>
  );
};

export default ShareBalance;
