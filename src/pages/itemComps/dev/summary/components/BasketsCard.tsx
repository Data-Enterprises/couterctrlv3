// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import {
  useCarts,
  useReceiptLoad,
  useStartReceipts,
} from "../../hooks/receipts";
import { useWeekLoad } from "../../hooks/report";

// Redux
import {
  retryReceipts,
  setReceiptRun,
} from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { amount } from "../../utils/format";
import { basketsCard } from "../utils";

// Components
import ReceiptBar from "../../components/ReceiptBar";
import StatCard from "./StatCard";

/**
 * Baskets' answer, with Bought with's under it: what a deal did to the cart. It asks
 * before reading a big group's receipts, and shows how far they are. Part of them
 * never reads as all of them, so the figures wait for the last one.
 */
const BasketsCard = () => {
  const { dispatch, storeCount, receiptRun, receiptNames } = useItemCompsCtx();
  const ask = useStartReceipts();
  const { planned, read, total, missing, lostWeek, done } = useReceiptLoad();
  const { parts, sums } = useCarts();
  const waiting = useWeekLoad().state.now === "loading";
  const figures = useMemo(
    () => (done && read ? basketsCard(parts, sums, receiptNames) : null),
    [done, read, parts, sums, receiptNames],
  );
  const lost = missing > 0 || lostWeek;
  const stopped = receiptRun === "stopped";
  const card = { title: "Baskets", tab: "baskets" as const, figures };

  if (ask)
    return (
      <StatCard {...card}>
        <p>
          Reads every receipt that held either list, at {storeCount} stores.
          This can take several minutes.
        </p>
        <button
          type="button"
          onClick={() => dispatch(setReceiptRun("on"))}
          className="cc-btn-primary text-[12px]"
        >
          Load baskets
        </button>
        <p>Bought with uses the same receipts.</p>
      </StatCard>
    );
  if (figures)
    return (
      <StatCard
        {...card}
        note={
          lost
            ? "some receipts didn't load"
            : `${amount(sums.both, "qty")} had both`
        }
      />
    );
  if (done)
    return (
      <StatCard {...card}>
        <p>
          {lost ? "The receipts didn't load." : "No receipt held either list."}
        </p>
        {lost && (
          <button
            type="button"
            onClick={() => dispatch(retryReceipts())}
            className="cc-btn-outline text-[12px]"
          >
            Retry
          </button>
        )}
      </StatCard>
    );
  if (waiting) return <StatCard {...card} />;
  return (
    <StatCard {...card}>
      <p className="font-semibold tabular-nums">
        {planned
          ? `${amount(read, "qty")} of ${amount(total, "qty")} receipts read`
          : "Finding the receipts"}
      </p>
      <span className="w-full flex">
        <ReceiptBar read={read} total={total} />
      </span>
      <p>
        {stopped
          ? "Stopped. Open shows what is in."
          : "Newest week first. It keeps going on the other tabs."}
      </p>
      <button
        type="button"
        onClick={() => dispatch(setReceiptRun(stopped ? "on" : "stopped"))}
        className="cc-btn-outline text-[12px]"
      >
        {stopped ? "Load the rest" : "Stop"}
      </button>
    </StatCard>
  );
};

export default BasketsCard;
