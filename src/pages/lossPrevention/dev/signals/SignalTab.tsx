// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useOpenStore } from "../hooks/store";

// Redux
import {
  setPickedCashier,
  setPickedHour,
  setPickedLane,
  setStoreTab,
  setTxFilters,
  type LpSubject,
} from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { groupBySubject, subjectKeyOf } from "../utils/lines";
import { gradeRows } from "../utils/signals";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import SignalDetail from "./components/SignalDetail";
import SignalList from "./components/SignalList";

interface SignalTabProps {
  subject: LpSubject;
}

/** The Cashiers, Lanes and Hours tabs: every one graded against its own usual week on the left, and the picked one's finding and carousel on the right. */
const SignalTab = ({ subject }: SignalTabProps) => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const { scopedWeek, scopedUsual, metric, threshold } = useOpenStore();

  const rows = useMemo(
    () => gradeRows(groupBySubject(scopedWeek, subject), groupBySubject(scopedUsual, subject), metric, threshold),
    [scopedWeek, scopedUsual, subject, metric, threshold],
  );
  const picked = subject === "cashier" ? ctx.pickedCashier : subject === "lane" ? ctx.pickedLane : ctx.pickedHour;
  const signal = rows.find((r) => r.key === picked) ?? rows[0] ?? null;
  const week = useMemo(() => (signal ? scopedWeek.filter((l) => subjectKeyOf(subject, l) === signal.key) : []), [scopedWeek, subject, signal]);
  const usual = useMemo(() => (signal ? scopedUsual.filter((l) => subjectKeyOf(subject, l) === signal.key) : []), [scopedUsual, subject, signal]);

  const pick = (key: string) =>
    dispatch(subject === "cashier" ? setPickedCashier(key) : subject === "lane" ? setPickedLane(key) : setPickedHour(key));
  const seeTransactions =
    subject === "hour" || !signal
      ? undefined
      : () => {
          dispatch(setTxFilters(subject === "cashier" ? { cashier: signal.key, lane: null } : { lane: signal.key, cashier: null }));
          dispatch(setStoreTab("transactions"));
        };

  if (!rows.length) return <EmptyPrompt title="No exceptions" description="Nothing for this type in this week" />;

  return (
    <div className="flex-1 min-h-0 flex">
      <SignalList subject={subject} rows={rows} metric={metric} pickedKey={signal?.key ?? null} onPick={pick} />
      {signal && (
        <SignalDetail
          key={signal.key}
          subject={subject}
          signal={signal}
          week={week}
          usual={usual}
          metric={metric}
          threshold={threshold}
          onSeeTransactions={seeTransactions}
        />
      )}
    </div>
  );
};

export default SignalTab;
