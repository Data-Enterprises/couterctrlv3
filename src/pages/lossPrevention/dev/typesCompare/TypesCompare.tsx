// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useCounterpartLines } from "../hooks/lines";
import { useOpenStore } from "../hooks/store";

// Redux
import { setCounterpart, setPickedType } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { formatChange, overUnder } from "../utils";
import { weekSalesOf } from "../utils/rates";
import { measureOf, storeKeyOf } from "../utils/signals";
import { ONLY_ONE_TONE, topCashierOf, TYPE_COMPARE_COLS, typeCompareRows, typeDays, typePiles } from "./utils";

// Components
import CompareHead from "../../../../components-dev/compare/CompareHead";
import OnlyOneStoreNote from "../../../../components-dev/compare/OnlyOneStoreNote";
import PileBar from "../../../../components-dev/compare/PileBar";
import CtaStrip from "../../../../components-dev/CtaStrip";
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import PageInfoButton from "../../../../components-dev/PageInfoButton";
import TypeCompareDetail from "./components/TypeCompareDetail";
import TypeCompareLine from "./components/TypeCompareLine";

/**
 * The Types tab while a counterpart is chosen, as Sales' Sub depts becomes its comparison: every exception type,
 * the open store against the counterpart, each against its own usual, and the picked type side by side. LP
 * Investigate opens from here once it is built.
 */
const TypesCompare = () => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const { key: hereKey, signal, rows, week: hereLines, usual: hereUsualLines, metric, threshold } = useOpenStore();
  const theirLines = useCounterpartLines();
  const cp = ctx.counterpart;
  const theirsKey = cp ? storeKeyOf({ storeid: cp.storeid, store_number: cp.storeNumber }) : "";
  const theirSignal = rows.find((r) => r.key === theirsKey) ?? null;
  const hereName = signal?.label ?? "";

  const typeRows = useMemo(
    () =>
      ctx.typeTotals && theirsKey
        ? typeCompareRows(
            ctx.typeTotals.week,
            ctx.typeTotals.usual,
            hereKey,
            theirsKey,
            ctx.typeFilter,
            metric,
            threshold,
            weekSalesOf(ctx.storeSales, hereKey, ctx.params.lpStart),
            weekSalesOf(ctx.storeSales, theirsKey, ctx.params.lpStart),
          )
        : [],
    [ctx.typeTotals, hereKey, theirsKey, ctx.typeFilter, metric, threshold, ctx.storeSales, ctx.params.lpStart],
  );
  const piles = typePiles(typeRows);
  const pileTotal = Math.max(1, typeRows.length);
  const onlyHere = typeRows.filter((r) => r.only === "here");
  const onlyTheirs = typeRows.filter((r) => r.only === "theirs");
  const picked = typeRows.find((r) => r.type === ctx.pickedType) ?? typeRows[0] ?? null;
  const worse = signal?.pct !== null && signal?.pct !== undefined && (theirSignal?.pct ?? -Infinity) < signal.pct;
  // What each store's week is worth against its usual, for the headline.
  const worth = (s: typeof signal) => (s?.usual ? overUnder(measureOf(s.totals, metric), measureOf(s.usual, metric), metric) : null);
  const hereWorth = worth(signal);
  const theirsWorth = worth(theirSignal);

  // Back clears the counterpart and the panel swaps this for the single-store tab.
  if (!cp) return null;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <CompareHead
        onBack={() => dispatch(setCounterpart(null))}
        vsName={cp.storeName}
        right={<PageInfoButton page="loss-prevention" variant="light" title="How two stores are compared" className="flex-shrink-0 -my-1" />}
        headline={
          <p className="text-[16.5px] font-bold leading-snug text-content truncate">
            {signal?.pct === null || !signal ? (
              <>No usual week to compare with {cp.storeName}</>
            ) : (
              <>
                {signal.pct >= 0 ? "Up" : "Down"}{" "}
                <span className={worse ? "text-delta_negative_text" : "text-delta_positive_text"}>
                  {Math.abs(signal.pct).toFixed(2)}%
                </span>{" "}
                on its usual
                {hereWorth && <span className="font-semibold"> ({hereWorth})</span>}, against {cp.storeName}&rsquo;s{" "}
                {theirSignal?.pct === null || !theirSignal ? "no usual" : formatChange(theirSignal.pct)}
                {theirsWorth && <span className="font-semibold"> ({theirsWorth})</span>}
              </>
            )}
          </p>
        }
      >
        {typeRows.length > 0 && (
          <PileBar
            className="mt-2.5"
            segments={[
              ...(piles.here > 0
                ? [{ key: "here", label: `${piles.here} up more here`, share: piles.here / pileTotal, minPct: 14, tone: "bg-red-500 text-custom-white" }]
                : []),
              ...(piles.theirs > 0
                ? [{ key: "theirs", label: `${piles.theirs} up more at ${cp.storeName}`, share: piles.theirs / pileTotal, minPct: 14, tone: "bg-emerald-500 text-custom-white" }]
                : []),
              ...(piles.only > 0
                ? [{ key: "only", label: `${piles.only} only at one store`, share: 0, minPct: 0, tone: "bg-brand_navy/15 text-content", grow: true }]
                : []),
            ]}
          />
        )}
        {piles.only > 0 && (
          <CtaStrip
            tone={ONLY_ONE_TONE}
            className="mt-1.5 rounded-md border"
            label={
              <>
                <span className="font-bold tabular-nums">{piles.only}</span> exception {piles.only === 1 ? "type is" : "types are"} had by only one of the two stores
              </>
            }
            trailing="Not compared"
            detail={
              <span className="flex flex-col gap-2 text-[13px] leading-snug">
                <OnlyOneStoreNote
                  what="exception types only one store had"
                  onlyMine={onlyHere.map((r) => r.type)}
                  onlyTheirs={onlyTheirs.map((r) => r.type)}
                  mineWorth={String(onlyHere.reduce((s, r) => s + (r.here.totals?.trans ?? 0), 0)) + " transactions"}
                  theirsWorth={String(onlyTheirs.reduce((s, r) => s + (r.theirs.totals?.trans ?? 0), 0)) + " transactions"}
                  compareStoreName={cp.storeName}
                />
              </span>
            }
          />
        )}
      </CompareHead>

      {!typeRows.length ? (
        <EmptyPrompt title="No exceptions" description="Neither store had exceptions this week" />
      ) : (
        <div className="flex-1 min-h-0 flex">
          <div className="w-[480px] flex-shrink-0 border-r border-line_hair flex flex-col min-h-0">
            <div
              className="grid gap-2.5 px-2.5 py-1.5 border-b border-line_hair flex-shrink-0 text-[10.5px] cc-caps-strong"
              style={{ gridTemplateColumns: TYPE_COMPARE_COLS }}
            >
              <span>Type</span>
              <span className="text-right">Here vs usual</span>
              <span className="text-right truncate">{cp.storeName}</span>
              <span>Gap</span>
            </div>
            <div className="cc-scroll">
              {typeRows.map((r) => (
                <TypeCompareLine key={r.type} row={r} selected={r.type === picked?.type} onPick={(t) => dispatch(setPickedType(t))} />
              ))}
            </div>
          </div>
          {picked && (
            <TypeCompareDetail
              row={picked}
              hereName={hereName}
              theirsName={cp.storeName}
              hereTop={topCashierOf(hereLines, picked.type)}
              theirsTop={topCashierOf(theirLines.week, picked.type)}
              theirsLoading={theirLines.loading}
              hereDays={typeDays(hereLines, hereUsualLines, picked.type, ctx.params.lpStart, picked.metric)}
              theirsDays={typeDays(theirLines.week, theirLines.usual, picked.type, ctx.params.lpStart, picked.metric)}
              threshold={threshold}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default TypesCompare;
