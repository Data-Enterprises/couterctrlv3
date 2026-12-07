// Hooks
import { useItemCompsCtx } from "../../hooks";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { SIDE_RULE } from "../../utils";
import { amount, signedAmount } from "../../utils/format";
import { bridgeBars } from "../utils";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Bucket, LoadState } from "../../interfaces";
import type { BridgeScale, BridgeSums } from "../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface BridgeProps {
  side: Side;
  name: string;
  sums: BridgeSums;
  scale: BridgeScale;
  /** Whether the weeks before are in: there are no steps without them. */
  state: LoadState;
  picked: Bucket;
  onPick: (bucket: Bucket) => void;
}

/** How one list got from the weeks before to these weeks, a bar for each step. A step opens its items. */
const Bridge = ({ side, name, sums, scale, state, picked, onPick }: BridgeProps) => {
  const { metric } = useItemCompsCtx();
  const empty =
    state === "loading" ? `Loading the prior ${WEEKS} weeks` : state === "failed" ? `The prior ${WEEKS} weeks didn't load` : !sums.prior && !sums.now ? "No sales" : "";
  const bars = empty ? [] : bridgeBars(sums, scale);

  return (
    <div className="min-w-0 px-4 py-2.5">
      <div className={`flex items-center gap-1.5 pb-1.5 border-b-2 ${SIDE_RULE[side]}`}>
        <ListBadge side={side} />
        <span className="truncate text-[13px] font-bold text-content">{name}</span>
        <div className="flex-1" />
        {!empty && scale.lo > 0 && <span className="text-[11px] text-content whitespace-nowrap">Bars from {amount(scale.lo, metric)}</span>}
      </div>
      {empty ? (
        <div className="h-[182px] flex items-center justify-center text-[13px] font-medium text-content">{empty}</div>
      ) : (
        <>
          <div className="flex gap-1 h-[150px] mt-2 border-b border-line_strong">
            {bars.map((b) => {
              const up = b.value >= 0;
              const text = b.step ? signedAmount(b.value, metric) : amount(b.value, metric);
              return (
                <button
                  key={b.key}
                  type="button"
                  disabled={!b.step}
                  aria-label={`${name} ${b.label} ${text}`}
                  onClick={() => b.step && onPick(b.step)}
                  className={`relative flex-1 min-w-0 h-full rounded-t-md border border-b-0 ${
                    b.step && b.step === picked ? "cc-row-selected" : "border-transparent enabled:hover:bg-fill_soft"
                  }`}
                >
                  <span
                    className={`absolute inset-x-0 mb-0.5 text-center text-[12px] font-semibold whitespace-nowrap tabular-nums ${
                      !b.step ? "text-content" : up ? "text-delta_positive_text" : "text-delta_negative_text"
                    }`}
                    style={{ bottom: `${b.bottom + b.height}%` }}
                  >
                    {text}
                  </span>
                  <span
                    className={`absolute left-1/4 right-1/4 rounded-sm ${!b.step ? SIDE_FILL[side] : up ? "bg-emerald-500" : "bg-red-500"}`}
                    style={{ bottom: `${b.bottom}%`, height: `${b.height}%` }}
                  />
                </button>
              );
            })}
          </div>
          <div className="flex gap-1 pt-1">
            {bars.map((b) => (
              <span key={b.key} className="flex-1 min-w-0 text-center text-[11px] text-content">
                {b.label}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Bridge;
