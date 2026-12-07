// Hooks
import { useAppDispatch } from "../../../../hooks";
import { useInvestigation } from "./hooks";

// Redux
import { setInvestigation } from "../../../../features/dev/devLossPreventionSlice";

// Components
import BackButton from "../../../../components-dev/BackButton";
import LoadingIndicator from "../../../../components-dev/loading/LoadingIndicator";
import CashierNotebook from "./cashier/CashierNotebook";
import StoreNotebook from "./store/StoreNotebook";

/**
 * The page's full-width state while an investigation is open: the store vs store notebook from Types compare, or a
 * cashier's from the Cashiers tab. The page underneath keeps its picks, which is how Back puts the reader where they were.
 */
const LpInvestigation = () => {
  const dispatch = useAppDispatch();
  const { target, data, history, loading, error, waiting } = useInvestigation();
  if (!target || !data) return null;
  if (error) {
    return (
      <div className="h-full cc-panel shadow-card-sm flex flex-col items-center justify-center gap-3 p-6">
        <div className="cc-notice text-[12px]">{error}</div>
        <BackButton tone="light" onClick={() => dispatch(setInvestigation(null))} />
      </div>
    );
  }
  if (loading) {
    return (
      <div className="h-full cc-panel shadow-card-sm relative">
        <LoadingIndicator message="Loading the investigation" />
      </div>
    );
  }
  if (target.kind === "store") return <StoreNotebook data={data} waiting={waiting.paidOuts} />;
  return (
    <CashierNotebook
      key={target.cashier}
      data={data}
      cashier={target.cashier}
      name={target.cashierName}
      history={history}
      fromStore={!!target.from}
      waiting={waiting.history ? "Reading earlier weeks" : waiting.paidOuts ? "Reading paid outs" : waiting.historyError ? "Earlier weeks could not be read" : null}
    />
  );
};

export default LpInvestigation;
