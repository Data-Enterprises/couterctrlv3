// Hooks
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames, useWeekLoad } from "../../hooks/report";

// Utils
import { copyToClipboard } from "../../../../../components-dev/utils";
import { CARD, changeText, SIDES, TABLE_HEAD } from "../../utils";
import { amount, signedAmount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { valueOf } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";
import { bucketItems, ITEM_COLS, STEPS } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Bucket } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";

interface MovedItemsProps {
  step: Bucket;
}

/** The items behind the step picked, from both lists, biggest change first. */
const MovedItems = ({ step }: MovedItemsProps) => {
  const { metric } = useItemCompsCtx();
  const report = useReport();
  const { state } = useWeekLoad();
  const names = useSideNames();
  const toast = useToast();
  // Sorting an item into a step needs the weeks before.
  if (state.prior !== "in") return null;

  const items = bucketItems(report.items, step, metric);
  const count = (side: Side) => items.filter((i) => i.side === side).length;
  const copy = (side: Side) => {
    const codes = items.filter((i) => i.side === side).map((i) => i.code);
    copyToClipboard(codes).then(
      () => toast.success(`${plural(codes.length, "UPC")} copied`),
      () => toast.error("The UPCs couldn't be copied"),
    );
  };

  return (
    <div className={`flex-shrink-0 text-content ${CARD}`} data-help="movers">
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <span className="text-[14px] font-bold">{STEPS.find((s) => s.key === step)?.label}</span>
        <span className="text-[12px]">
          {names.A} {count("A")} | {names.B} {count("B")} items
        </span>
        <div className="flex-1" />
        {SIDES.map((side) => (
          <button
            key={side}
            type="button"
            disabled={!count(side)}
            onClick={() => copy(side)}
            className="cc-btn-outline rounded-md px-2.5 py-1 text-[12px] disabled:opacity-40"
          >
            Copy {names[side]} UPCs
          </button>
        ))}
      </div>
      <div className={`${ITEM_COLS} h-7 mx-3.5 ${TABLE_HEAD}`}>
        <span />
        <span>Item</span>
        <span>UPC</span>
        <span className="text-right">Last {WEEKS} weeks</span>
        <span className="text-right">Prior {WEEKS} weeks</span>
        <span className="text-right">Change</span>
      </div>
      <div className="px-3.5 pb-2.5">
        {items.map((i) => {
          const now = valueOf(i.sums.now, metric);
          const was = valueOf(i.sums.prior, metric);
          return (
            <div key={i.code} className={`${ITEM_COLS} h-9 border-b border-line_hair text-[13px] tabular-nums`}>
              <SideDot side={i.side} />
              <span className="truncate font-semibold" title={i.name}>
                {i.name}
              </span>
              <span className="text-[12px]">{i.code}</span>
              <span className="text-right font-semibold">{now ? amount(now, metric) : "No sales"}</span>
              <span className="text-right">{was ? amount(was, metric) : "—"}</span>
              <span className={`text-right font-bold ${changeText(now >= was)}`}>{signedAmount(now - was, metric)}</span>
            </div>
          );
        })}
        {!items.length && <p className="px-2 py-2.5 text-[12px]">None in either list.</p>}
      </div>
    </div>
  );
};

export default MovedItems;
