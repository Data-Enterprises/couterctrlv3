// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { retryCompWeeks } from "../../../../../features/dev/devItemCompsSlice";

// Interfaces
import type { FoundTag, ItemTag } from "../interfaces";

// Components
import FoundTags from "./FoundTags";
import SubTags from "./SubTags";

interface TagRowProps {
  listId: string;
  subTags: ItemTag[];
  foundTags: FoundTag[];
  /** Whether sub departments are still to come, or some didn't load. */
  loading: boolean;
  failed: boolean;
}

/** The tags over a list's items, each leaving out all of its own. */
const TagRow = ({
  listId,
  subTags,
  foundTags,
  loading,
  failed,
}: TagRowProps) => {
  const { dispatch } = useItemCompsCtx();
  return (
    <>
      {(subTags.length > 0 || foundTags.length > 0 || loading) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-4 pb-2.5 flex-shrink-0">
          <SubTags listId={listId} tags={subTags} loading={loading} />
          <FoundTags listId={listId} tags={foundTags} />
        </div>
      )}
      {failed && (
        <div className="mx-4 mb-2 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-medium flex-shrink-0">
          <span className="flex-1">
            {subTags.length ? "Some sub" : "Sub"} departments didn't load. You
            can still tick items and compare.
          </span>
          <button
            type="button"
            onClick={() => dispatch(retryCompWeeks())}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}
    </>
  );
};

export default TagRow;
