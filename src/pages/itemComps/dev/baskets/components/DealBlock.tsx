// Hooks
import { useCartLoad, useCartSums } from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";

// Utils
import { changeText, columnShare, SIDES } from "../../utils";
import { dealGap, measured, measureMoved } from "../../utils/carts";
import { DEAL_ROWS } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartMeasure } from "../../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import MovedText from "../../components/MovedText";
import SideDot from "../../components/SideDot";

interface DealBlockProps {
  side: Side;
  measure: CartMeasure;
}

/** One list's deal carts against its regular ones: the gap and what it was, then each as a bar with its change. Both lists' bars are on one scale. */
const DealBlock = ({ side, measure }: DealBlockProps) => {
  const names = useSideNames();
  const { now, prior } = useCartSums();
  const state = useCartLoad().state.prior;
  const gap = dealGap(measure, now[side]);
  const most = Math.max(
    ...SIDES.flatMap((s) =>
      DEAL_ROWS.map(({ kind }) => measure.of(now[s][kind]) ?? 0),
    ),
  );

  return (
    <div className="min-w-0 text-[13px] tabular-nums">
      <span className="flex items-center gap-1.5 cc-caps text-[11px] leading-4">
        <SideDot side={side} small />
        <span className="truncate">{names[side]} deal vs regular</span>
      </span>
      <p className="flex items-center gap-2 pb-1 whitespace-nowrap">
        <span
          className={`text-[24px] font-bold leading-[30px] ${changeText(gap?.up ?? null)}`}
        >
          {gap?.text ?? "—"}
        </span>
        {state === "loading" ? (
          <span className="ml-auto flex items-center gap-1">
            was
            <span className="w-11">
              <Bar />
            </span>
          </span>
        ) : (
          state === "in" && (
            <span className="ml-auto">
              was {dealGap(measure, prior[side])?.text ?? "—"}
            </span>
          )
        )}
      </p>
      {DEAL_ROWS.map(({ kind, label, fill }) => (
        <div
          key={kind}
          className="grid grid-cols-[52px_minmax(0,1fr)_56px_60px] gap-2 items-center h-[26px]"
        >
          <span>{label}</span>
          <span
            className={`h-3 rounded-r-[3px] cc-bar-x ${fill[side]}`}
            style={{
              width: `${columnShare(measure.of(now[side][kind]) ?? 0, most) * 100}%`,
            }}
          />
          <span className="text-right font-semibold">
            {measured(measure, now[side][kind])}
          </span>
          <span className="text-right text-[12px]">
            <MovedText
              change={measureMoved(
                measure,
                { now: now[side][kind], prior: prior[side][kind] },
                state,
              )}
            />
          </span>
        </div>
      ))}
    </div>
  );
};

export default DealBlock;
