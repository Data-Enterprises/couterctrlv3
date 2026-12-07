// Hooks
import { useMemo, useState } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useOpenStore } from "../hooks/store";

// Redux
import { setPickedDay } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { formatChange } from "../utils";
import { USUAL_WEEKS } from "../utils/signals";
import { groupShareOf, storeDayCards, storeKpis } from "./utils";

// Components
import DayCardStrip from "../../../../components-dev/DayCardStrip";
import LoadingIndicator from "../../../../components-dev/loading/LoadingIndicator";
import CompareTab from "../compare/CompareTab";
import KpiStrip from "../components/KpiStrip";
import LPExportModal from "../export/LPExportModal";
import HoursCompare from "../hoursCompare/HoursCompare";
import SignalTab from "../signals/SignalTab";
import SummaryTab from "../summary/SummaryTab";
import TransactionsTab from "../transactions/TransactionsTab";
import TypesCompare from "../typesCompare/TypesCompare";
import StoreHeader from "./components/StoreHeader";
import StoreTabs from "./components/StoreTabs";

/** One store, laid out like Sales' store panel: the title bar tinted by its grade, its KPIs, its day cards and its tabs. */
const StorePanel = () => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const store = useOpenStore();
  const { metric, threshold } = store;
  const [exportOpen, setExportOpen] = useState<boolean>(false);
  const canExport = !store.loading && !store.error && store.scopedWeek.length > 0;

  const cells = useMemo(
    () => storeKpis(store.scopedWeek, store.scopedUsual, USUAL_WEEKS, metric, threshold, groupShareOf(store.rows, store.key, metric)),
    [store.scopedWeek, store.scopedUsual, metric, threshold, store.rows, store.key],
  );
  const days = useMemo(
    () => storeDayCards(store.week, store.usual, ctx.params.lpStart, metric),
    [store.week, store.usual, ctx.params.lpStart, metric],
  );

  return (
    <div className="cc-panel shadow-sm h-full">
      <StoreHeader
        name={store.signal?.label ?? ""}
        grade={store.signal?.grade ?? "ungraded"}
        counterpartName={ctx.counterpart?.storeName ?? null}
        onExport={canExport ? () => setExportOpen(true) : null}
      />
      {exportOpen && <LPExportModal onClose={() => setExportOpen(false)} />}
      {/* Everything under the header, and the frame the receipt rail slides over. */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <KpiStrip cells={cells} />
        <div className="flex-shrink-0">
          <DayCardStrip
            days={days.days}
            weekValue={days.weekValue}
            weekDelta={days.weekDelta}
            selected={ctx.pickedDay ?? ""}
            onSelect={(iso) => dispatch(setPickedDay(iso || null))}
            weekDeltaBasis="usual"
            higherIsWorse
            dayOnDateLine
            formatDelta={formatChange}
          />
        </div>
        <StoreTabs hasGroup={store.rows.length > 1} />
        {store.error ? (
          <div className="p-4">
            <div className="cc-notice text-[12px]">{store.error}</div>
          </div>
        ) : store.loading ? (
          <div className="flex-1 relative">
            <LoadingIndicator message="Loading this store's exceptions" />
          </div>
        ) : ctx.storeTab === "summary" ? (
          <SummaryTab />
        ) : ctx.storeTab === "types" ? (
          ctx.counterpart ? (
            <TypesCompare />
          ) : (
            <SignalTab subject="type" />
          )
        ) : ctx.storeTab === "compare" ? (
          <CompareTab />
        ) : ctx.storeTab === "cashiers" ? (
          <SignalTab subject="cashier" />
        ) : ctx.storeTab === "lanes" ? (
          <SignalTab subject="lane" />
        ) : ctx.storeTab === "hours" ? (
          ctx.counterpart ? (
            <HoursCompare />
          ) : (
            <SignalTab subject="hour" />
          )
        ) : (
          <TransactionsTab />
        )}
      </div>
    </div>
  );
};

export default StorePanel;
