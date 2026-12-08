// Hooks
import { Fragment } from "react";
import { useSideNames } from "../hooks/report";

// Utils
import { changeText, SIDES } from "../utils";

// Interfaces
import type { Readout } from "../interfaces";

// Components
import CursorTipBox from "../../../../components-dev/tooltip/CursorTipBox";
import SideDot from "./SideDot";

interface ReadoutTipProps {
  readout: Readout;
  x: number;
  y: number;
}

/** A readout that follows the mouse, laid out as Sales' hour tooltip is: a title, then a line a figure, with a column for each list when it is about both. */
const ReadoutTip = ({
  readout: { title, pair, rows },
  x,
  y,
}: ReadoutTipProps) => {
  const names = useSideNames();
  return (
    <CursorTipBox x={x} y={y} className="py-2.5 min-w-[200px]">
      <div className="mb-1.5 max-w-[340px] text-[14px] font-bold text-content">
        {title}
      </div>
      <div
        className={`grid ${pair ? "grid-cols-[1fr_auto_auto]" : "grid-cols-[1fr_auto]"} gap-x-5 text-[13px] leading-relaxed text-content whitespace-nowrap`}
      >
        {pair && (
          <>
            <span />
            {SIDES.map((side) => (
              <span
                key={side}
                className="flex items-center justify-end gap-1.5 font-semibold"
              >
                <SideDot side={side} small />
                <span className="max-w-[110px] truncate">{names[side]}</span>
              </span>
            ))}
          </>
        )}
        {rows.map(({ label, values }) => (
          <Fragment key={label}>
            <span className="max-w-[260px] truncate first-letter:uppercase">
              {label}
            </span>
            {values.map(({ text, up }, i) => (
              <span
                key={i}
                className={`text-right font-semibold tabular-nums ${changeText(up)}`}
              >
                {text}
              </span>
            ))}
          </Fragment>
        ))}
      </div>
    </CursorTipBox>
  );
};

export default ReadoutTip;
