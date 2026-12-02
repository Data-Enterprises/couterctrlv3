// Interfaces
import type { Board } from "../interfaces";

// Components
import BoardRowButton from "./BoardRowButton";
import CheckTile from "./CheckTile";

interface FindingCardProps {
  board: Board;
  picked: string;
  onPick: (key: string) => void;
}

/** A step's finding: the claim and the figure that carries it on one tint, the checks, then the rows that pick the right-hand card. */
const FindingCard = ({ board, picked, onPick }: FindingCardProps) => (
  <div className="rounded-lg bg-custom-white shadow-card px-5 py-4 min-w-0 flex flex-col gap-4">
    <div className="rounded-md bg-bkg px-3.5 py-3 flex flex-col gap-2">
      <p className="text-[15px] font-semibold leading-snug text-content">
        {board.verdict && (
          <span className={board.verdict === "holds" ? "text-delta_positive_text" : "text-severity_watch_text"}>
            {board.verdict === "holds" ? "It holds." : "Not as the totals put it."}{" "}
          </span>
        )}
        {board.claim}
      </p>
      <div className="flex items-baseline gap-3 flex-wrap">
        <span className={`text-[30px] font-bold tabular-nums leading-none ${board.figHot ? "text-delta_negative_text" : "text-content"}`}>{board.fig}</span>
        <span className="text-[13.5px] text-content/95 min-w-0">{board.figSub}</span>
      </div>
    </div>

    {board.checks && (
      <div className="grid grid-cols-2 gap-2">
        {board.checks.map((c) => (
          <CheckTile key={c.q} check={c} />
        ))}
      </div>
    )}

    <div className="flex flex-col gap-0.5">
      <span className="cc-caps text-[10px] mb-1">{board.rowsTitle}</span>
      {board.rows.map((r) => (
        <BoardRowButton key={r.key} row={r} on={r.key === picked} onPick={() => onPick(r.key)} />
      ))}
    </div>
  </div>
);

export default FindingCard;
