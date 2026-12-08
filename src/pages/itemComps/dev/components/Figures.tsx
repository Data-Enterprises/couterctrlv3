// Hooks
import { Fragment } from "react";

// Utils
import { changePill } from "../utils";

// Interfaces
import type { Figure } from "../interfaces";

// Components
import Bar from "../../../../components-dev/skeleton/Bar";
import MovedText from "./MovedText";
import SideDot from "./SideDot";

interface FiguresProps {
  figures: Figure[];
  /** False draws bars in place of the values. */
  ready?: boolean;
  helpAnchor?: string;
}

/** A KPI band, full width and centred like Sales': the label, the value with its change as a tag, and one line. */
const Figures = ({ figures, ready = true, helpAnchor }: FiguresProps) => (
  <div
    data-help={helpAnchor}
    className="grid grid-flow-col auto-cols-fr divide-x divide-line_hair border-b border-line_hair bg-fill_soft flex-shrink-0"
  >
    {figures.map((f) => (
      <div
        key={f.key}
        className="min-w-0 px-3 py-2 text-center text-content"
        title={f.tip}
      >
        <div className="flex items-center justify-center gap-1.5 text-[11px] cc-caps-strong">
          {f.side && <SideDot side={f.side} small />}
          <span className="truncate">{f.label}</span>
        </div>
        {ready ? (
          <>
            <div className="flex items-baseline justify-center gap-1.5 mt-0.5 tabular-nums">
              <span className="truncate text-[14px] font-bold">{f.value}</span>
              {f.change === "loading" ? (
                <span className="self-center w-10">
                  <Bar h={14} />
                </span>
              ) : (
                f.change && (
                  <span
                    className={`flex-shrink-0 text-[11px] cc-tag ${changePill(f.change.up)}`}
                  >
                    {f.change.text}
                  </span>
                )
              )}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold tabular-nums">
              {f.changes?.map((change, i) => (
                <Fragment key={i}>
                  {i > 0 && " | "}
                  {change ? <MovedText change={change} /> : "—"}
                </Fragment>
              ))}{" "}
              {f.sub}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-1.5">
            <Bar w="50%" h={14} />
            <Bar w="70%" h={10} />
          </div>
        )}
      </div>
    ))}
  </div>
);

export default Figures;
