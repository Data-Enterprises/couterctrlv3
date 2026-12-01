// Hooks
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setTxFilters } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { txChipClass } from "../utils";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";
import SelectFilter from "../../../../../components-dev/filters/SelectFilter";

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
      <SelectFilter
        options={cashiers.map((c) => ({ label: c.label, value: c.key }))}
        value={f.cashier ?? ""}
        onChange={(v) => dispatch(setTxFilters({ cashier: v || null }))}
        placeholder="All cashiers"
        className="w-[140px]"
      />
      <SelectFilter
        options={lanes.map((l) => ({ label: l.label, value: l.key }))}
        value={f.lane ?? ""}
        onChange={(v) => dispatch(setTxFilters({ lane: v || null }))}
        placeholder="All lanes"
        className="w-[110px]"
      />
      <Checkbox
        checked={f.flaggedOnly}
        onChange={(v) => dispatch(setTxFilters({ flaggedOnly: v }))}
        label="Flagged only"
        className="text-[11px] text-content"
      />
    </div>
  );
};

export default TxToolbar;
