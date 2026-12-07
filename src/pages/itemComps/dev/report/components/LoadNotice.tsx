// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useWeekLoad } from "../../hooks/report";

// Redux
import { retryCompWeeks } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { loadNote } from "../utils";

/** How far the weeks have loaded, or which didn't, with Retry. */
const LoadNotice = () => {
  const { dispatch, weeks } = useItemCompsCtx();
  const note = loadNote(useWeekLoad(), weeks);
  if (!note) return null;
  return (
    <div role="status" className="mx-4 mt-2.5 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold flex-shrink-0">
      <span className="flex-1">{note.text}</span>
      {note.retry && (
        <button type="button" onClick={() => dispatch(retryCompWeeks())} className="underline underline-offset-2">
          Retry
        </button>
      )}
    </div>
  );
};

export default LoadNotice;
