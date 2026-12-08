// Utils
import { CARD } from "../utils";

// Interfaces
import type { PairRow } from "../interfaces";

// Components
import PairButton from "./PairButton";
import PairHead from "./PairHead";

interface PairCardProps<K extends string> {
  title: string;
  sub: string;
  rows: PairRow<K>[];
  picked: K;
  onPick: (key: K) => void;
  /** False holds the rows' places until there is something to open. */
  ready?: boolean;
  helpAnchor: string;
}

/** A change for each list, a row each. The row picked is the slide showing beside it. */
const PairCard = <K extends string>({
  title,
  sub,
  rows,
  picked,
  onPick,
  ready = true,
  helpAnchor,
}: PairCardProps<K>) => (
  <div
    className={`flex-shrink-0 overflow-hidden text-content ${CARD}`}
    data-help={helpAnchor}
  >
    <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
      <span className="text-[14px] font-bold">{title}</span>
      <span className="text-[12px]">{sub}</span>
    </div>
    <PairHead />
    {rows.map((r) => (
      <PairButton
        key={r.key}
        row={r}
        selected={r.key === picked}
        disabled={!ready}
        onPick={() => onPick(r.key)}
      />
    ))}
  </div>
);

export default PairCard;
