// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useOpenStore } from "../hooks/store";

// Redux
import { setCounterpart, setInvestigation, setPickedType } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { COMPARE_NOTE_TONE } from "../../../../components-dev/compare/utils";
import { severityDotClass } from "../../../../utils/severity";
import { kpiMeasure } from "../utils";
import { weekSalesOf } from "../utils/rates";
import { storeKeyOf } from "../utils/signals";
import { TYPE_LIST_COLS, typeCompareRows, typeHead } from "./utils";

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
 * The Types tab while a counterpart is chosen, laid out as Sales' Sub dept comparison: how far ahead or behind the
 * open store is in exceptions, the piles that net is made of, every type with its gap, and the picked type as a
 * report that makes the case for LP Investigate.
 */
const TypesCompare = () => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const { key: hereKey, signal, metric, threshold } = useOpenStore();
  const cp = ctx.counterpart;
  const theirsKey = cp ? storeKeyOf({ storeid: cp.storeid, store_number: cp.storeNumber }) : "";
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
  const head = typeHead(typeRows, metric);
  const onlyHere = typeRows.filter((r) => r.only === "here");
  const onlyTheirs = typeRows.filter((r) => r.only === "theirs");
  const onlyCount = onlyHere.length + onlyTheirs.length;
  const picked = typeRows.find((r) => r.type === ctx.pickedType) ?? typeRows[0] ?? null;
  const fmt = (n: number) => kpiMeasure(n, metric);
  // Both piles drawn, each says only its figure; one alone says what it covers.
  const both = head.ahead > 0 && head.behind > 0;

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
            {head.net > 0 ? (
              <>
                Ahead by <span className="text-delta_negative_text">{fmt(head.net)}</span> in exceptions
              </>
            ) : head.net < 0 ? (
              <>
                Behind by <span className="text-delta_positive_text">{fmt(-head.net)}</span> in exceptions
              </>
            ) : (
              <>Level with {cp.storeName}</>
            )}
          </p>
        }
      >
        {(head.ahead > 0 || head.behind > 0) && (
          <PileBar
            className="mt-2.5"
            segments={[
              ...(head.ahead > 0
                ? [
                    {
                      key: "ahead",
                      label: both ? `${fmt(head.ahead)} ahead` : `${fmt(head.ahead)} ahead on the types both stores ring`,
                      share: head.ahead / (head.ahead + head.behind),
                      minPct: 12,
                      tone: `text-custom-white ${severityDotClass.critical}`,
                      grow: !both,
                    },
                  ]
                : []),
              ...(head.behind > 0
                ? [
                    {
                      key: "behind",
                      label: both ? `${fmt(head.behind)} behind` : `${fmt(head.behind)} behind on the types both stores ring`,
                      share: 0,
                      minPct: 0,
                      tone: `text-custom-white ${severityDotClass.healthy}`,
                      grow: true,
                    },
                  ]
                : []),
            ]}
          />
        )}
        {onlyCount > 0 && (
          <CtaStrip
            tone={COMPARE_NOTE_TONE}
            className="mt-1.5 rounded-md border"
            label={
              <>
                <span className="font-bold tabular-nums">{onlyCount}</span> exception {onlyCount === 1 ? "type is" : "types are"} rung at only
                one of the two stores
              </>
            }
            trailing="Not compared"
            detail={
              <span className="flex flex-col gap-2 text-[14px] leading-snug">
                <OnlyOneStoreNote
                  what="exception types only one store rang"
                  onlyMine={onlyHere.map((r) => r.type)}
                  onlyTheirs={onlyTheirs.map((r) => r.type)}
                  mineWorth={fmt(head.onlyHereWorth)}
                  theirsWorth={fmt(head.onlyTheirsWorth)}
                  compareStoreName={cp.storeName}
                  better="less"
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
          <div className="flex flex-col min-h-0 border-r border-brand_navy/15" style={{ width: "39.5%" }}>
            <div
              className="flex-shrink-0 grid items-center gap-2 px-3 py-1.5 border-b border-brand_navy/15 text-[10px] cc-caps"
              style={{ gridTemplateColumns: TYPE_LIST_COLS }}
            >
              <span />
              <span className="min-w-0">Type</span>
              <span className="text-right">Exception gap</span>
              <span className="text-right">Trans</span>
            </div>
            <div className="flex-1 min-h-0 overflow-auto thin-scrollbar">
              {typeRows.map((r) => (
                <TypeCompareLine
                  key={r.type}
                  row={r}
                  selected={r.type === picked?.type}
                  theirsShort={cp.storeNumber}
                  onPick={(t) => dispatch(setPickedType(t))}
                />
              ))}
            </div>
          </div>
          {picked && (
            <TypeCompareDetail
              row={picked}
              hereName={hereName}
              theirsName={cp.storeName}
              theirsShort={cp.storeNumber}
              onInvestigate={() => dispatch(setInvestigation({ kind: "store", type: picked.type }))}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default TypesCompare;
