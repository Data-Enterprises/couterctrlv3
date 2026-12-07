// Utils
import { changeText } from "../utils";

// Interfaces
import type { Figure } from "../interfaces";

// Components
import Bar from "../../../../components-dev/skeleton/Bar";
import SideDot from "./SideDot";

interface FiguresProps {
  figures: Figure[];
  /** Where it sits: a card, or a strip across the report. */
  className: string;
  /** False draws bars in place of the values. */
  ready?: boolean;
  help?: string;
}

/** A row of figures, each read top to bottom: label, value, one line. */
const Figures = ({ figures, className, ready = true, help }: FiguresProps) => (
  <div data-help={help} className={`grid grid-flow-col auto-cols-fr divide-x divide-line_field flex-shrink-0 ${className}`}>
    {figures.map((f) => (
      <div key={f.key} className="min-w-0 flex flex-col gap-0.5 px-3.5 py-2.5 text-content" title={f.tip}>
        <span className="flex items-center gap-1.5 cc-caps text-[11px]">
          {f.side && <SideDot side={f.side} small />}
          <span className="truncate">{f.label}</span>
        </span>
        {ready ? (
          <>
            <span className="truncate text-[18px] leading-7 font-bold tabular-nums">{f.value}</span>
            <span className="truncate text-[12px] tabular-nums">
              {f.change && <span className={`font-bold ${changeText(f.change.up)}`}>{f.change.text} </span>}
              {f.sub}
            </span>
          </>
        ) : (
          <div className="flex flex-col gap-2 py-1.5">
            <Bar w="60%" h={18} />
            <Bar w="80%" h={10} />
          </div>
        )}
      </div>
    ))}
  </div>
);

export default Figures;
