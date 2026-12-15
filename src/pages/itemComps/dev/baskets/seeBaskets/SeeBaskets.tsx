// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import {
  usePairCodes,
  usePeriods,
  useSideNames,
  useStoreLabels,
} from "../../hooks/report";
import { useSeenBaskets } from "./hooks";

// Utils
import { TABLE_HEAD } from "../../utils";
import { rangeLabel, spanOf } from "../../utils/weeks";
import {
  BASKET_COLS,
  BASKET_FILTERS,
  basketCounts,
  lineShown,
  listLines,
} from "./utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { BasketFilter } from "./interfaces";

// Components
import { XMarkIcon } from "@heroicons/react/20/solid";
import EmptyPrompt from "../../../../../components-dev/EmptyPrompt";
import TextFilter from "../../../../../components-dev/filters/TextFilter";
import ReceiptSkeleton from "../../../../../components-dev/skeleton/ReceiptSkeleton";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";
import Transaction from "../../../../../components-dev/transactions/Transaction";
import BasketChip from "./components/BasketChip";
import BasketRow from "./components/BasketRow";

interface SeeBasketsProps {
  side: Side;
  onClose: () => void;
}

/** Every basket that bought one list at the store, biggest first, beside the receipt of the one picked with the list's lines marked. */
const SeeBaskets = ({ side, onClose }: SeeBasketsProps) => {
  const { searched, store } = useItemCompsCtx();
  const names = useSideNames();
  const labels = useStoreLabels();
  const { now } = usePeriods();
  const codes = usePairCodes()[side];
  const { state, baskets } = useSeenBaskets(side);
  const [filter, setFilter] = useState<BasketFilter>("all");
  const [picked, setPicked] = useState<string | null>(null);
  const [find, setFind] = useState<string>("");
  const [listOnly, setListOnly] = useState<boolean>(false);

  const counts = basketCounts(baskets);
  const shown =
    filter === "all" ? baskets : baskets.filter((b) => b.kind === filter);
  const open = shown.find((b) => b.id === picked) ?? shown[0];
  const where = store ? labels[store] : searched?.name;

  return (
    <div className="cc-modal-backdrop z-50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label={`${names[side]} baskets`}
        className="cc-panel shadow-xl w-[1040px] max-w-full h-[580px] max-h-full flex flex-col overflow-hidden text-content"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-none flex items-center gap-2.5 h-11 px-4 bg-brand_navy text-custom-white">
          <span className="text-[14px] font-bold truncate">
            {names[side]} baskets
          </span>
          <span className="flex-1 text-[12.5px] truncate">
            {where} | {rangeLabel(spanOf(now))}
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="cc-navy-link"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 min-h-0 grid grid-cols-[500px_minmax(0,1fr)]">
          <div className="min-h-0 flex flex-col px-3.5 py-3 border-r border-brand_line">
            <div className="flex-none flex items-center gap-1.5 mb-2">
              {BASKET_FILTERS.map((f) => (
                <BasketChip
                  key={f.key}
                  label={f.label}
                  count={counts[f.key]}
                  on={filter === f.key}
                  onPick={() => setFilter(f.key)}
                />
              ))}
              <span className="ml-auto text-[12px]">Biggest first</span>
            </div>
            <div className={`flex-none ${BASKET_COLS} h-7 px-2 ${TABLE_HEAD}`}>
              <span>Date</span>
              <span>Price</span>
              <span>Register | Sale</span>
              <span className="text-right">Items</span>
              <span className="text-right">Basket</span>
            </div>
            <div className="cc-scroll mt-1">
              {state === "loading" ? (
                <SkeletonRows label="Loading the baskets" rows={12} figures={2} />
              ) : state === "failed" ? (
                <EmptyPrompt title="The baskets didn't load" />
              ) : !shown.length ? (
                <EmptyPrompt title="No baskets" />
              ) : (
                shown.map((b) => (
                  <BasketRow
                    key={b.id}
                    basket={b}
                    on={b.id === open?.id}
                    onPick={() => setPicked(b.id)}
                  />
                ))
              )}
            </div>
          </div>
          <div className="min-h-0 flex flex-col">
            <div className="flex-none flex items-center gap-2 px-3 pt-3 pb-2">
              <TextFilter
                value={find}
                onChange={setFind}
                placeholder="Search the receipt"
              />
              <BasketChip
                label={`${names[side]} items`}
                count={open ? listLines(open.lines, codes) : 0}
                on={listOnly}
                onPick={() => setListOnly(!listOnly)}
              />
            </div>
            <div className="flex-1 min-h-0 flex flex-col">
              {state === "loading" ? (
                <ReceiptSkeleton label="Loading the receipt" />
              ) : (
                open && (
                  <Transaction
                    trans={open.lines}
                    saleType="Sale"
                    marked={codes}
                    shown={lineShown(find, listOnly, codes)}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeeBaskets;
