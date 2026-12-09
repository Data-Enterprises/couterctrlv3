// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import {
  useDealItems,
  usePriorItems,
  useReport,
  useWeekLoad,
} from "../../hooks/report";

// Utils
import { WEEKS } from "../../utils/weeks";
import { dealsCard } from "../utils";

// Components
import StatCard from "./StatCard";

/** Deals' answer: what each list sold on deal across the 4 weeks. */
const DealsCard = () => {
  const { metric } = useItemCompsCtx();
  const report = useReport();
  const items = useDealItems();
  const before = usePriorItems();
  const { now, prior } = useWeekLoad().state;
  const figures = useMemo(
    () =>
      now === "in" ? dealsCard(items, before, report, metric, prior) : null,
    [now, prior, items, before, report, metric],
  );
  return (
    <StatCard
      title="Deals"
      note={
        metric === "qty"
          ? `units on deal, ${WEEKS} weeks`
          : `sold on deal, ${WEEKS} weeks`
      }
      tab="deals"
      figures={figures}
    />
  );
};

export default DealsCard;
