// Utils
import { itemCount, money, tenth } from "../utils/format";

// Interfaces
import type { EvohAverages } from "../interfaces";

interface AveragesTableProps {
  averages: EvohAverages;
}

/** The averages a line each, a unit and a pound in their own columns, for a
 *  panel too short for the larger figures. */
const AveragesTable = ({ averages: a }: AveragesTableProps) => {
  const rows = [
    { label: "Avg cost", pair: a.cost, show: money },
    { label: "Avg sold price", pair: a.price, show: money },
    { label: "Avg inventory", pair: a.inventory, show: tenth },
  ];
  const pounds = rows.some((r) => r.pair.pound !== null);
  const line = `grid items-center gap-2 h-[21px] border-b border-line_hair last:border-b-0 ${
    pounds ? "grid-cols-[minmax(0,1fr)_56px_56px]" : "grid-cols-[minmax(0,1fr)_72px]"
  }`;
  const figure = (n: number | null, show: (n: number) => string) => (
    <span className="text-right font-bold">{n === null ? "—" : show(n)}</span>
  );
  return (
    <div className="text-[12px] text-content tabular-nums">
      <div className={line}>
        <span className="truncate text-[11px]">{itemCount(a.items)} in stock</span>
        <span className="text-right text-[10px] cc-caps-strong">Unit</span>
        {pounds && <span className="text-right text-[10px] cc-caps-strong">Lb</span>}
      </div>
      {rows.map((r) => (
        <div key={r.label} className={line}>
          <span className="truncate">{r.label}</span>
          {figure(r.pair.unit, r.show)}
          {pounds && figure(r.pair.pound, r.show)}
        </div>
      ))}
      <div className="flex items-center justify-between gap-2 h-[21px]">
        <span>Avg EVOH an item</span>
        {figure(a.value ?? 0, money)}
      </div>
    </div>
  );
};

export default AveragesTable;
