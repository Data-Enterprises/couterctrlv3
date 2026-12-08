// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import {
  retryCompWeeks,
  tickListSub,
} from "../../../../../features/dev/devItemCompsSlice";

// Interfaces
import type { SubTag } from "../interfaces";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";
import Bar from "../../../../../components-dev/skeleton/Bar";

interface SubTagsProps {
  listId: string;
  tags: SubTag[];
  loading: boolean;
  failed: boolean;
}

/** The list's sub departments. A click leaves out every item in one, whichever search found it; another puts them back. */
const SubTags = ({ listId, tags, loading, failed }: SubTagsProps) => {
  const { dispatch } = useItemCompsCtx();
  return (
    <>
      {(tags.length > 0 || loading) && (
        <div
          className="flex flex-wrap items-center gap-1.5 max-h-[104px] overflow-y-auto thin-scrollbar px-4 pb-2.5 flex-shrink-0"
          data-help="sub-tags"
          aria-busy={loading}
        >
          <span className="cc-caps text-[10px] mr-1">Sub departments</span>
          {tags.map(({ name, total, on }) => (
            <Checkbox
              key={name.toLowerCase()}
              checked={on === total}
              mixed={on > 0 && on < total}
              onChange={() =>
                dispatch(tickListSub({ id: listId, sub: name, on: on === 0 }))
              }
              label={
                <span className="flex items-center gap-1.5 text-[12px] text-content">
                  <span className={`font-semibold ${on ? "" : "line-through"}`}>
                    {name}
                  </span>{" "}
                  <span className="tabular-nums">
                    {on > 0 && on < total ? `${on} of ${total}` : total}
                  </span>
                </span>
              }
              className={`h-[26px] px-2 rounded-md border ${
                on
                  ? "border-brand_line_2 hover:border-brand_slate bg-custom-white"
                  : "border-line_field bg-fill_muted"
              }`}
            />
          ))}
          {loading &&
            (tags.length ? ["58px"] : ["58px", "46px", "76px", "54px"]).map(
              (w) => (
                <span
                  key={w}
                  className="inline-flex items-center h-[26px] px-2 rounded-md border border-line_field bg-custom-white"
                >
                  <Bar w={w} h={10} />
                </span>
              ),
            )}
        </div>
      )}
      {failed && (
        <div className="mx-4 mb-2 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-medium flex-shrink-0">
          <span className="flex-1">
            {tags.length ? "Some sub" : "Sub"} departments didn't load. You can
            still tick items and compare.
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

export default SubTags;
