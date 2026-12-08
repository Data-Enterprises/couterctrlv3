// Hooks
import { useSideNames } from "../hooks/report";

// Utils
import { CARD, changeText, PAIR_COLS, SIDES } from "../utils";

// Interfaces
import type { PairRow } from "../interfaces";

// Components
import SideDot from "./SideDot";

interface PairCardProps<K extends string> {
  title: string;
  sub: string;
  rows: PairRow<K>[];
  picked: K;
  onPick: (key: K) => void;
  /** False holds the rows' places until there is something to open. */
  ready?: boolean;
  help: string;
}

/** A change for each list, a row each. The row picked is the slide showing beside it. */
const PairCard = <K extends string>({ title, sub, rows, picked, onPick, ready = true, help }: PairCardProps<K>) => {
  const names = useSideNames();
  return (
    <div className={`flex-shrink-0 overflow-hidden text-content ${CARD}`} data-help={help}>
      <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
        <span className="text-[14px] font-bold">{title}</span>
        <span className="text-[12px]">{sub}</span>
      </div>
      <div className={`${PAIR_COLS} py-1.5 border-b border-line_hair cc-caps text-[11px]`}>
        <span />
        {SIDES.map((side) => (
          <span key={side} className="flex items-center justify-end gap-1.5 min-w-0">
            <SideDot side={side} small />
            <span className="truncate">{names[side]}</span>
          </span>
        ))}
      </div>
      {rows.map((r) => (
        <button
          key={r.key}
          type="button"
          disabled={!ready}
          aria-pressed={r.key === picked}
          onClick={() => onPick(r.key)}
          className={`${PAIR_COLS} pl-3 w-full h-[45px] text-left text-[13px] border-l-2 border-b border-b-line_hair last:border-b-0 transition-colors ${
            r.key === picked ? "cc-row-selected" : "border-transparent enabled:hover:bg-fill_soft"
          }`}
        >
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-semibold">{r.label}</span>
            {r.sub && <span className="block text-[11px]">{r.sub}</span>}
          </span>
          {SIDES.map((side) => {
            const value = r.values[side];
            return (
              <span key={side} className={`text-right text-[14px] font-semibold tabular-nums ${value ? changeText(value.up) : ""}`}>
                {value?.text ?? "—"}
              </span>
            );
          })}
        </button>
      ))}
    </div>
  );
};

export default PairCard;
