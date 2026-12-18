// Utils
import { itemCount, money, tenth } from "../utils/format";

// Interfaces
import type { EvohAverages, EvohPair } from "../interfaces";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";
import TopCard from "./TopCard";

interface AveragesCardProps {
  /** Null while they are on their way. */
  averages: EvohAverages | null;
}

/** The averages over what is on hand, a unit and a pound in their own columns. */
const AveragesCard = ({ averages: a }: AveragesCardProps) => {
  const rows: { label: string; pair?: EvohPair; show: (n: number) => string }[] = [
    { label: "Avg cost", pair: a?.cost, show: money },
    { label: "Avg sold price", pair: a?.price, show: money },
    { label: "Avg inventory an item", pair: a?.inventory, show: tenth },
  ];
  const pounds = rows.some((r) => r.pair && r.pair.pound !== null);
  const line = `grid items-center gap-2 h-[24px] border-b border-line_hair ${
    pounds ? "grid-cols-[minmax(0,1fr)_64px_64px]" : "grid-cols-[minmax(0,1fr)_72px]"
  }`;
  const figure = (n: number | null | undefined, show: (n: number) => string) =>
    a ? (
      <span className="text-right font-bold">{n == null ? "—" : show(n)}</span>
    ) : (
      <span className="justify-self-end">
        <Bar w="48px" />
      </span>
    );
  return (
    <TopCard title="Averages" helpAnchor="evoh-averages">
      {a && !a.items ? (
        <p className="pt-1 text-[12px]">
          No stock left in these items, so there is nothing to average
        </p>
      ) : (
        <div className="text-[12px] tabular-nums">
          <div className={line}>
            <span className="truncate text-[11px]">
              {a ? `${itemCount(a.items)} with stock left` : <Bar w="110px" />}
            </span>
            <span className="text-right text-[10px] cc-caps-strong">Unit</span>
            {pounds && <span className="text-right text-[10px] cc-caps-strong">Lb</span>}
          </div>
          {rows.map((r) => (
            <div key={r.label} className={line}>
              <span className="truncate">{r.label}</span>
              {figure(r.pair?.unit, r.show)}
              {pounds && figure(r.pair?.pound, r.show)}
            </div>
          ))}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 h-[24px]">
            <span className="truncate">Avg EVOH an item</span>
            {figure(a?.value, money)}
          </div>
        </div>
      )}
    </TopCard>
  );
};

export default AveragesCard;
