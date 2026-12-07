// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useOpenStore } from "../hooks/store";

// Redux
import { setStoreTab } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { groupBySubject, groupByType, totalsOf } from "../utils/lines";
import { gradeRows, gradeTypeRows } from "../utils/signals";
import { hourBars } from "../utils/hours";
import { hourFacts } from "./utils";

// Components
import HourlyCard from "./components/HourlyCard";
import TypeCard from "./components/TypeCard";
import WhoCard from "./components/WhoCard";

/** The store's Summary tab: its exception types, the cashiers and lanes to look at, and when it happened. */
const SummaryTab = () => {
  const dispatch = useAppDispatch();
  const { scopedWeek: week, scopedUsual: usual, metric, threshold } = useOpenStore();

  const types = useMemo(() => gradeTypeRows(groupByType(week), groupByType(usual), metric, threshold), [week, usual, metric, threshold]);
  const cashiers = useMemo(
    () => gradeRows(groupBySubject(week, "cashier"), groupBySubject(usual, "cashier"), metric, threshold),
    [week, usual, metric, threshold],
  );
  const lanes = useMemo(
    () => gradeRows(groupBySubject(week, "lane"), groupBySubject(usual, "lane"), metric, threshold),
    [week, usual, metric, threshold],
  );
  const bars = useMemo(() => hourBars(week, usual, metric), [week, usual, metric]);
  const facts = useMemo(() => hourFacts(week, usual, bars), [week, usual, bars]);

  return (
    <div className="cc-scroll bg-custom-white p-3.5">
      <div className="grid grid-cols-3 gap-3.5">
        <TypeCard totals={totalsOf(week)} types={types} metric={metric} onAll={() => dispatch(setStoreTab("types"))} />
        <WhoCard title="Cashiers to look at" noun="cashiers" signals={cashiers} metric={metric} onAll={() => dispatch(setStoreTab("cashiers"))} />
        <WhoCard title="Lanes to look at" noun="lanes" signals={lanes} metric={metric} onAll={() => dispatch(setStoreTab("lanes"))} />
        <HourlyCard bars={bars} facts={facts} metric={metric} />
      </div>
    </div>
  );
};

export default SummaryTab;
