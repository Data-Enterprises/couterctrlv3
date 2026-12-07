// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useOpenStore } from "../hooks/store";
import { useGroupDays } from "../hooks/totals";

// Redux
import { setCounterpart, setStoreTab } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { formatChange, formatMeasure } from "../utils";
import { formatRate, RATE_LABEL } from "../utils/rates";
import { storeOfKey } from "../utils/signals";
import { pctGapText, rateGapText } from "../utils/compare";
import { COMPARE_COLS, COMPARE_MIN, compareRows, compareSortValue } from "./utils";

// Interfaces
import type { CompareCol, CompareRow } from "./interfaces";

// Components
import ComparePicker from "../../../../components-dev/compare/ComparePicker";
import GapPill from "../components/GapPill";
import TrendSpark from "./components/TrendSpark";

/**
 * The Compare tab: every other store against its own usual week and its exception rate, set against the open
 * store's. Picking one makes it the counterpart and lands on Types, as Sales' Compare lands on Sub depts.
 */
const CompareTab = () => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const { key: openKey, rows, metric } = useOpenStore();
  useGroupDays(true);

  const { open, others } = useMemo(
    () => compareRows(rows, openKey, metric, ctx.storeSales, ctx.params.lpStart, ctx.groupDays?.byDay ?? null, ctx.typeFilter),
    [rows, openKey, metric, ctx.storeSales, ctx.params.lpStart, ctx.groupDays, ctx.typeFilter],
  );

  if (!open) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 text-center text-[12.5px] text-content/95">
        This store is not in the current search.
      </div>
    );
  }

  const pick = (r: CompareRow) => {
    const { storeid, store_number } = storeOfKey(r.key);
    dispatch(setCounterpart({ storeid, storeNumber: store_number, storeName: r.label }));
    dispatch(setStoreTab("types"));
  };

  return (
    <div className="flex-1 min-h-0">
      <ComparePicker<CompareRow, CompareCol>
        intro={
          <>
            How <span className="font-semibold text-content">{open.label}</span> (
            <span className="font-semibold text-content">{open.pct === null ? "no usual week" : `${formatChange(open.pct)} on its usual`}</span>,{" "}
            <span className="font-semibold text-content">
              {formatRate(open.rate, metric)} {metric === "amount" ? "of sales" : "sold"}
            </span>
            ) stands against each store. Pick one to compare type by type.
          </>
        }
        rows={others}
        keyOf={(r) => r.key}
        searchOf={(r) => [r.label, storeOfKey(r.key).store_number]}
        columns={[
          { col: "now", label: "Exceptions", className: "justify-end" },
          { col: "pct", label: "vs their usual", className: "justify-end" },
          { col: "rate", label: RATE_LABEL[metric], className: "justify-end" },
          { col: "trend", label: "3 wks", className: "justify-center" },
          { col: "gap", label: "Gap vs usual", className: "justify-start" },
          { col: "rateGap", label: `Gap ${RATE_LABEL[metric]}`, className: "justify-start" },
        ]}
        sortValue={compareSortValue}
        gridCols={COMPARE_COLS}
        minWidth={COMPARE_MIN}
        cells={(r) => (
          <>
            <span className="min-w-0 truncate font-medium">{r.label}</span>
            <span className="text-right tabular-nums font-semibold text-[14px] bg-store_compare_tint -mx-1 px-1 py-[7px]">
              {formatMeasure(r.now, metric)}
            </span>
            <span className="text-right tabular-nums">{r.pct === null ? "—" : formatChange(r.pct)}</span>
            <span className="text-right tabular-nums">{formatRate(r.rate, metric)}</span>
            <TrendSpark weeks={r.trend} grade={r.grade} />
            <GapPill gap={r.gap} text={pctGapText(r.gap)} />
            <GapPill gap={r.rateGap} text={rateGapText(r.rateGap, metric)} />
          </>
        )}
        isPicked={(r) => {
          const { storeid, store_number } = storeOfKey(r.key);
          return ctx.counterpart?.storeid === storeid && ctx.counterpart?.storeNumber === store_number;
        }}
        onPick={pick}
        rowTitle={(r) => `Compare ${open.label} against ${r.label}, type by type`}
      />
    </div>
  );
};

export default CompareTab;
