// Hooks
import { useMemo, useState } from "react";
import { useTriStateSort } from "../../../../utils/useTriStateSort";
import { useLossPreventionCtx } from "../hooks";
import { useStoreSignals } from "../hooks/totals";

// Utils
import { PERF_SORT_HEADER } from "../../../../components-dev/utils";
import { PCT_COL_W, type SevFilter } from "../../../../utils/severity";
import { weekLabelOf } from "../utils/days";
import { ALL_TYPES } from "../utils/lines";
import { gradeCounts, leadTypeByStore, measureOf, pctChange, storeKeyOf } from "../utils/signals";
import { sortValueOf, TY_COL_W, visibleStores } from "./utils";

// Interfaces
import type { Signal } from "../interfaces";
import type { LedgerSortCol } from "./interfaces";

// Components
import SeverityChips from "../../../../components-dev/SeverityChips";
import SortHeader from "../../../../components-dev/SortHeader";
import StoreColFilter from "../../../../components-dev/StoreColFilter";
import LedgerHeader from "./components/LedgerHeader";
import StoreRow from "./components/StoreRow";
import TypePicker from "../components/TypePicker";

interface StoreLedgerProps {
  onStoreSelect: (row: Signal) => void;
  onOpenSearch: () => void;
}

/** Loss Prevention's store list, laid out like Sales' ledger: the header, the Crit / Watch / OK chips,
 *  and every store graded on the picked type against its usual week, worst first. */
const StoreLedger = ({ onStoreSelect, onOpenSearch }: StoreLedgerProps) => {
  const ctx = useLossPreventionCtx();
  const { rows } = useStoreSignals();
  const [sevFilter, setSevFilter] = useState<SevFilter>("all");
  const [storeFilter, setStoreFilter] = useState<string>("");
  const { sort, handleSort, applySort } = useTriStateSort<LedgerSortCol>();

  const leads = useMemo(
    () => (ctx.typeFilter === ALL_TYPES && ctx.typeTotals ? leadTypeByStore(ctx.typeTotals.week) : null),
    [ctx.typeFilter, ctx.typeTotals],
  );
  const counts = gradeCounts(rows);
  const total = rows.reduce((s, r) => s + measureOf(r.totals, ctx.metric), 0);
  // Only stores with a usual week are compared with it, as the group view's tile counts them.
  const compared = rows.filter((r) => r.usual && measureOf(r.usual, ctx.metric) > 0);
  const vsUsualPct = pctChange(
    compared.reduce((s, r) => s + measureOf(r.totals, ctx.metric), 0),
    compared.reduce((s, r) => s + measureOf(r.usual!, ctx.metric), 0),
  );
  const visible = applySort(visibleStores(rows, sevFilter, storeFilter), (r, col) => sortValueOf(r, col, ctx.metric));
  const selectedKey = ctx.selectedStoreId ? storeKeyOf({ storeid: ctx.selectedStoreId, store_number: ctx.selectedStoreNumber }) : "";

  return (
    <div className="flex flex-col min-w-0 shadow-lg" style={{ flexBasis: "30%", flexShrink: 0 }}>
      <LedgerHeader
        weekLabel={weekLabelOf(ctx.params.lpStart, ctx.params.lpEnd)}
        total={total}
        vsUsualPct={vsUsualPct}
        onOpenSearch={onOpenSearch}
      />

      <div className="flex items-center justify-between px-4 py-2 bg-custom-white border-x border-line_hair">
        <div data-help="severity-chips" className="flex items-center gap-1.5">
          <SeverityChips
            value={sevFilter}
            onChange={setSevFilter}
            counts={{ critical: counts.critical, watch: counts.watch, healthy: counts.healthy }}
            large
          />
        </div>
        <TypePicker />
      </div>

      <div className="flex-1 overflow-hidden bg-custom-white rounded-b-xl shadow-sm border border-t-0 border-line_hair flex flex-col">
        <div className="flex items-center gap-2.5 px-3 py-1.5 border-b border-line_hair flex-shrink-0">
          <span className="w-2 flex-shrink-0" />
          <span className="flex-1 min-w-0 flex items-center">
            <StoreColFilter value={storeFilter} onApply={setStoreFilter} />
          </span>
          <div className="flex items-center gap-[14px]">
            <SortHeader col="ty" label="This wk" sort={sort} onSort={handleSort} width={TY_COL_W} className={`${PERF_SORT_HEADER} justify-end pl-2.5`} />
            <SortHeader col="pct" label="vs Usual" sort={sort} onSort={handleSort} width={PCT_COL_W} className={`${PERF_SORT_HEADER} justify-center`} />
          </div>
        </div>
        <div data-help="list" className="flex-1 overflow-y-auto thin-scrollbar">
          {visible.map((row) => (
            <StoreRow
              key={row.key}
              row={row}
              leadType={leads?.get(row.key) ?? null}
              metric={ctx.metric}
              isSelected={row.key === selectedKey}
              onClick={onStoreSelect}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default StoreLedger;
