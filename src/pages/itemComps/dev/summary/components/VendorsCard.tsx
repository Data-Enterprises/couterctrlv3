// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useWeekLoad } from "../../hooks/report";
import { useVendors } from "../../hooks/vendors";

// Redux
import { retryVendorWeeks } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { vendorsCard } from "../utils";

// Components
import StatCard from "./StatCard";

/** Vendors' answer: what the vendors behind each list sold in an average week. */
const VendorsCard = () => {
  const { dispatch, noWarehouse } = useItemCompsCtx();
  const { counted, held, total, failed, prior } = useVendors();
  // Which vendors supply a list comes from its item sales.
  const waiting = useWeekLoad().state.now === "loading";
  const ready = !waiting && held === total;
  const figures = useMemo(
    () => (ready ? vendorsCard(counted, prior) : null),
    [ready, counted, prior],
  );

  return (
    <StatCard
      title="Vendors"
      tab="vendors"
      note={
        !ready && !waiting
          ? `${held} of ${total} weeks in`
          : noWarehouse
            ? "a week, no warehouse"
            : "a week, with the warehouse"
      }
      figures={figures}
    >
      {failed && (
        <>
          <p>Some of the vendor weeks didn't load.</p>
          <button
            type="button"
            onClick={() => dispatch(retryVendorWeeks())}
            className="cc-btn-outline text-[12px]"
          >
            Retry
          </button>
        </>
      )}
    </StatCard>
  );
};

export default VendorsCard;
