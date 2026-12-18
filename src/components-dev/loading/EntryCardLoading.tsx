// Utils
import { SKETCH_FIELD_W } from "../skeleton/utils";

// Components
import Bar from "../skeleton/Bar";
import SkeletonStatus from "../skeleton/SkeletonStatus";

interface EntryCardLoadingProps {
  message?: string;
  /** Echoed back to the user — a long group fetch is far less unnerving when
   *  it names the search it is working on rather than spinning at nothing. */
  context?: string;
}

/** Fills an entry card's body while its search is in flight: its fields as
 *  bars, and the search it is working on.
 *
 *  Absolute so the caller can leave the real form mounted but
 *  `visibility: hidden` underneath: the card keeps its exact height (no jump
 *  on swap) and the form is genuinely not painted, rather than showing
 *  through a translucent mask. */
const EntryCardLoading = ({ message = "Loading...", context }: EntryCardLoadingProps) => (
  <div
    data-testid="entry-card-loading"
    aria-busy="true"
    className="absolute inset-0 flex flex-col justify-center gap-3 px-6"
  >
    <SkeletonStatus label={message} />
    {SKETCH_FIELD_W.map((w) => (
      <div key={w} className="flex flex-col gap-1.5">
        <Bar w={w} h={10} />
        <Bar h={32} />
      </div>
    ))}
    {context && (
      <p className="text-[11.5px] text-content text-center px-4 leading-snug">
        {context}
      </p>
    )}
  </div>
);

export default EntryCardLoading;
