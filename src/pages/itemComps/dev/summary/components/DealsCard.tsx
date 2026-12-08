// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useDealItems, useReport, useWeekLoad } from "../../hooks/report";

// Utils
import { dealsCard } from "../utils";

// Components
import StatCard from "./StatCard";

/** Deals' answer: how much of each list went on deal. */
const DealsCard = () => {
  const { metric } = useItemCompsCtx();
  const report = useReport();
  const items = useDealItems();
  const ready = useWeekLoad().state.now === "in";
  const figures = useMemo(
    () => (ready ? dealsCard(items, report, metric) : null),
    [ready, items, report, metric],
  );
  return <StatCard title="Deals" tab="deals" figures={figures} />;
};

export default DealsCard;
