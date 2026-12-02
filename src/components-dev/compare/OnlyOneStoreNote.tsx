interface OnlyOneStoreNoteProps {
  /** What is left out, as the sentence says it: "departments only one store carries". */
  what: string;
  /** The names only the open store has, and only the counterpart has. */
  onlyMine: string[];
  onlyTheirs: string[];
  /** What each pile is worth, already formatted by the page. */
  mineWorth: string;
  theirsWorth: string;
  compareStoreName: string;
  /** Whether more is good (sales) or bad (exceptions); it decides which pile reads green. */
  better?: "more" | "less";
}

/**
 * What a comparison leaves out because only one of the two stores has it, with what each pile is worth and every
 * one of them by name, so the head, the bar and this note still add up.
 */
const OnlyOneStoreNote = ({ what, onlyMine, onlyTheirs, mineWorth, theirsWorth, compareStoreName, better = "more" }: OnlyOneStoreNoteProps) => (
  <span>
    Not compared &mdash; {what}:{" "}
    {onlyMine.length > 0 && (
      <>
        <span className="font-semibold">{onlyMine.length}</span> only here worth{" "}
        <span className={`font-bold tabular-nums ${better === "more" ? "text-delta_positive_text" : "text-delta_negative_text"}`}>{mineWorth}</span>
      </>
    )}
    {onlyMine.length > 0 && onlyTheirs.length > 0 && <> &middot; </>}
    {onlyTheirs.length > 0 && (
      <>
        <span className="font-semibold">{onlyTheirs.length}</span> only at {compareStoreName} worth{" "}
        <span className={`font-bold tabular-nums ${better === "more" ? "text-delta_negative_text" : "text-delta_positive_text"}`}>{theirsWorth}</span>
      </>
    )}
    .
    <span className="mt-1 flex flex-col gap-0.5 text-content/95">
      {onlyMine.length > 0 && (
        <span>
          <span className="font-semibold">Only here:</span> {onlyMine.join(", ")}
        </span>
      )}
      {onlyTheirs.length > 0 && (
        <span>
          <span className="font-semibold">Only at {compareStoreName}:</span> {onlyTheirs.join(", ")}
        </span>
      )}
    </span>
  </span>
);

export default OnlyOneStoreNote;
