// Hooks
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setTxFilters } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { TX_SELECT, txChipClass } from "../utils";

interface TxToolbarProps {
  /** Each type with how many transactions it has. */
  types: { type: string; count: number }[];
  total: number;
  cashiers: { key: string; label: string }[];
  lanes: { key: string; label: string }[];
}

/** The Transactions filters: a chip per type, a cashier and a lane, and Flagged only. Kept in the slice, so another tab can open this one filtered. */
const TxToolbar = ({ types, total, cashiers, lanes }: TxToolbarProps) => {
  const dispatch = useAppDispatch();
  const { txFilters: f } = useLossPreventionCtx();

  return (
    <div className="flex items-center gap-1.5 px-3 py-2 bg-fill_muted border-b border-line_hair flex-wrap flex-shrink-0">
      <button onClick={() => dispatch(setTxFilters({ type: "all" }))} className={txChipClass(f.type === "all")}>
        All {total}
      </button>
      {types.map((t) => (
        <button key={t.type} onClick={() => dispatch(setTxFilters({ type: t.type }))} className={txChipClass(f.type === t.type)}>
          {t.type} {t.count}
        </button>
      ))}
      <span className="flex-1" />
      <select aria-label="Cashier" value={f.cashier ?? ""} onChange={(e) => dispatch(setTxFilters({ cashier: e.target.value || null }))} className={TX_SELECT}>
        <option value="">All cashiers</option>
        {cashiers.map((c) => (
          <option key={c.key} value={c.key}>
            {c.label}
          </option>
        ))}
      </select>
      <select aria-label="Lane" value={f.lane ?? ""} onChange={(e) => dispatch(setTxFilters({ lane: e.target.value || null }))} className={TX_SELECT}>
        <option value="">All lanes</option>
        {lanes.map((l) => (
          <option key={l.key} value={l.key}>
            {l.label}
          </option>
        ))}
      </select>
      <label className="text-[11px] text-content flex items-center gap-1">
        <input
          type="checkbox"
          className="cc-checkbox"
          checked={f.flaggedOnly}
          onChange={(e) => dispatch(setTxFilters({ flaggedOnly: e.target.checked }))}
        />
        Flagged only
      </label>
    </div>
  );
};

export default TxToolbar;
