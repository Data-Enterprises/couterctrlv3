// Interfaces
import type { Figure } from "../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";

interface FigureCellProps {
  figure: Figure;
  /** False until every one of the report's own weeks is in. */
  ready: boolean;
}

/** One figure: what it is, what it was, what it is now and how it moved. */
const FigureCell = ({ figure, ready }: FigureCellProps) => (
  <div className="px-3 pt-2 pb-1.5 text-center min-w-0">
    <div className="text-[10px] cc-caps-strong truncate" title={figure.label}>
      {figure.label}
    </div>
    {ready ? (
      <>
        <div className="text-[10px] font-bold text-content mb-0.5 truncate">{figure.sub}</div>
        <div className="flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-0.5">
          <span className="text-[14px] font-bold text-content tabular-nums">{figure.value}</span>
          {figure.tags.map((t) => (
            <span
              key={t.text}
              className={`text-[11px] cc-tag whitespace-nowrap ${
                t.up ? "bg-delta_positive_bg text-delta_positive_text" : "bg-delta_negative_bg text-delta_negative_text"
              }`}
            >
              {t.text}
            </span>
          ))}
        </div>
      </>
    ) : (
      <div className="flex flex-col items-center gap-1.5 py-1">
        <Bar w="60%" h={9} />
        <Bar w="44%" h={14} />
      </div>
    )}
  </div>
);

export default FigureCell;
