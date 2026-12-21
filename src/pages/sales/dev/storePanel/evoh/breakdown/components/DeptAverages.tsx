// Hooks
import { useMemo, useState } from "react";

// Utils
import { weight3 } from "../../../utils";
import { money, tenth } from "../../utils/format";
import { AVERAGE_COLS, AVERAGE_HEADS, deptAverages, FIRST_DEPTS } from "../utils";

// Interfaces
import type { EvohGridState } from "../../interfaces";

// Components
import RailSection from "../../components/RailSection";
import ShowAllButton from "./ShowAllButton";

interface DeptAveragesProps {
  grid: EvohGridState;
}

/** Each sub dept's averages over what it has on hand. Clicking one narrows the
 *  grid to it, and again lists them all. */
const DeptAverages = ({ grid: { everyDept, view, setFilter } }: DeptAveragesProps) => {
  const [all, setAll] = useState<boolean>(false);
  const depts = useMemo(() => deptAverages(everyDept), [everyDept]);
  if (depts.length === 0) return null;
  const figure = (n: number | null, show: (n: number) => string) => (
    <span className="text-right font-semibold">{n === null ? "—" : show(n)}</span>
  );
  return (
    <RailSection title="Averages by sub dept">
      <div className={`${AVERAGE_COLS} h-[27px] text-[10.5px] cc-caps`}>
        <span>Sub dept</span>
        {AVERAGE_HEADS.map((h) => (
          <span key={h} className="text-right">
            {h}
          </span>
        ))}
      </div>
      {(all ? depts : depts.slice(0, FIRST_DEPTS)).map((d) => {
        const on = view.depts.length === 1 && view.depts[0] === d.dept;
        return (
          <button
            key={d.label}
            type="button"
            aria-pressed={on}
            onClick={() => setFilter({ depts: on ? [] : [d.dept], pick: "all" })}
            className={`${AVERAGE_COLS} w-full h-7 border text-left text-[12.5px] tabular-nums transition-colors ${
              on
                ? "bg-filter_active border-filter_active_border"
                : "border-transparent even:bg-row_stripe hover:bg-brand_navy/[0.04]"
            }`}
          >
            <span className="truncate">{d.label}</span>
            {figure(d.cost, money)}
            {figure(d.price, money)}
            {figure(d.count, d.weighed ? weight3 : tenth)}
            {figure(d.value, money)}
          </button>
        );
      })}
      {depts.length > FIRST_DEPTS && (
        <ShowAllButton total={depts.length} all={all} onToggle={() => setAll(!all)} />
      )}
    </RailSection>
  );
};

export default DeptAverages;
