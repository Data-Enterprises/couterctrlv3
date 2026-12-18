// Utils
import { itemCount, money, pairFigures, tenth } from "../utils/format";

// Interfaces
import type { EvohAverages } from "../interfaces";

// Components
import AveragesTable from "./AveragesTable";

interface AveragesProps {
  averages: EvohAverages;
  /** One line an average, for a short panel. */
  short: boolean;
}

/** The averages over what is on hand, a unit and a pound apart. */
const Averages = ({ averages: a, short }: AveragesProps) => {
  if (!a.items)
    return (
      <p className="text-[13px] text-content">
        No stock left in these items, so there is nothing to average
      </p>
    );
  if (short) return <AveragesTable averages={a} />;
  const rows = [
    { label: "Avg cost", figures: pairFigures(a.cost, money, "a unit", "a lb") },
    { label: "Avg sold price", figures: pairFigures(a.price, money, "a unit", "a lb") },
    { label: "Avg inventory an item", figures: pairFigures(a.inventory, tenth, "units", "lb") },
    { label: "Avg EVOH an item", figures: [{ value: money(a.value ?? 0), of: "" }] },
  ];
  return (
    <div className="flex flex-col h-full text-content">
      {rows.map((r) => (
        <div
          key={r.label}
          className="py-2 first:pt-0 border-b border-line_hair last-of-type:border-b-0"
        >
          <div className="text-[10px] cc-caps-strong">{r.label}</div>
          <div className="grid grid-cols-2 gap-2 mt-0.5 tabular-nums">
            {r.figures.map((f) => (
              <span key={f.of} className="truncate text-[11px]">
                <span className="text-[16px] font-bold">{f.value}</span> {f.of}
              </span>
            ))}
          </div>
        </div>
      ))}
      <p className="mt-auto pt-2 text-[12px]">{itemCount(a.items)} with stock left</p>
    </div>
  );
};

export default Averages;
