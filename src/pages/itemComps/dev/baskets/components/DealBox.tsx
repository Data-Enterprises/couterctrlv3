// Hooks
import { useCartLoad } from "../../hooks/carts";

// Utils
import { measured, measureMoved } from "../../utils/carts";
import { WEEKS } from "../../utils/weeks";
import { DEAL_BOX_COLS, DEAL_ROWS } from "../utils";

// Interfaces
import type { CartSums } from "../../../../../interfaces/itemComps";
import type { CartMeasure } from "../../interfaces";

// Components
import MovedText from "../../components/MovedText";

interface DealBoxProps {
  now: Record<"deal" | "regular", CartSums>;
  prior: Record<"deal" | "regular", CartSums>;
  measure: CartMeasure;
}

/** Deal and regular baskets as two columns: the last weeks' figure, then its change on the weeks before. */
const DealBox = ({ now, prior, measure }: DealBoxProps) => {
  const state = useCartLoad().state.prior;
  return (
    <div className="mt-1.5 px-3 pt-1.5 pb-1 rounded-lg border border-brand_line bg-fill_soft shadow-card-sm text-[12.5px]">
      <div className={`${DEAL_BOX_COLS} h-5 cc-caps text-[10.5px]`}>
        <span />
        {DEAL_ROWS.map(({ kind, label }) => (
          <span key={kind} className="text-right">
            {label}
          </span>
        ))}
      </div>
      <div className={`${DEAL_BOX_COLS} h-6 border-b border-line_hair`}>
        <span className="truncate">Last {WEEKS} weeks</span>
        {DEAL_ROWS.map(({ kind }) => (
          <span key={kind} className="text-right font-semibold">
            {measured(measure, now[kind])}
          </span>
        ))}
      </div>
      <div className={`${DEAL_BOX_COLS} h-6`}>
        <span>Vs prior</span>
        {DEAL_ROWS.map(({ kind }) => (
          <span key={kind} className="text-right font-semibold">
            <MovedText
              change={measureMoved(
                measure,
                { now: now[kind], prior: prior[kind] },
                state,
              )}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default DealBox;
