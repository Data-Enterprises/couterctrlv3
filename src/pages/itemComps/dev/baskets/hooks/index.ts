// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useCarts } from "../../hooks/receipts";
import { usePeriods } from "../../hooks/report";

// Utils
import { cartStores, cartWeeks } from "../utils";

/** The carts read so far: all together, by week, and on a whole group by store. */
export const useBaskets = () => {
  const { searched, store, receiptPlan, receiptParts, failedReceipts } = useItemCompsCtx();
  const { now } = usePeriods();
  const { parts, sums } = useCarts();
  const weeks = useMemo(
    () => cartWeeks(receiptPlan, receiptParts, failedReceipts, now, store),
    [receiptPlan, receiptParts, failedReceipts, now, store],
  );
  const group = !!searched?.group && !store;
  const stores = useMemo(() => (group ? cartStores(parts) : null), [group, parts]);
  return { sums, weeks, stores };
};
