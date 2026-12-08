// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import {
  setCompView,
  swapCompSides,
} from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { pairCodes } from "../../utils/lists";
import { SIDES } from "../../utils";
import { pairNote } from "../utils";

// Components
import { ArrowsRightLeftIcon } from "@heroicons/react/16/solid";
import PairSlot from "./PairSlot";

/** The foot of the shelf: A against B, what still stops them being compared, and Compare. */
const PairFooter = () => {
  const { dispatch, lists, pair } = useItemCompsCtx();
  const codes = pairCodes(lists, pair);
  const note = pairNote(codes);

  return (
    <>
      {note && (
        <p className="mx-3 my-2.5 cc-notice border border-severity_watch_text/20 text-[12px] font-medium">
          {note}
        </p>
      )}
      <div
        className="flex items-center gap-2 h-[52px] px-3 border-t border-line_field bg-fill_soft flex-shrink-0"
        data-help="pair"
      >
        <PairSlot
          side="A"
          list={lists.find((l) => l.id === pair.A)}
          count={codes.A.size}
        />
        <span className="text-[12px] text-content">vs</span>
        <PairSlot
          side="B"
          list={lists.find((l) => l.id === pair.B)}
          count={codes.B.size}
        />
        <button
          type="button"
          title="Swap A and B"
          aria-label="Swap A and B"
          onClick={() => dispatch(swapCompSides())}
          className="w-[30px] h-[30px] flex items-center justify-center flex-shrink-0 rounded-md border border-brand_line_2 hover:border-brand_slate bg-custom-white text-content"
        >
          <ArrowsRightLeftIcon className="w-4 h-4" />
        </button>
        <div className="flex-1" />
        <button
          type="button"
          data-help="compare"
          disabled={SIDES.some((s) => !codes[s].size)}
          onClick={() => dispatch(setCompView("report"))}
          className="cc-btn-primary text-[12px] px-4 flex-shrink-0"
        >
          Compare
        </button>
      </div>
    </>
  );
};

export default PairFooter;
