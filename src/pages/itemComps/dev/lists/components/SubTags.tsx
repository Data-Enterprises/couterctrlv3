// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { tickListSub } from "../../../../../features/dev/devItemCompsSlice";

// Interfaces
import type { ItemTag } from "../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import TagBox from "./TagBox";

interface SubTagsProps {
  listId: string;
  tags: ItemTag[];
  loading: boolean;
}

/** The list's sub departments, to leave out whole, whichever search found their items. */
const SubTags = ({ listId, tags, loading }: SubTagsProps) => {
  const { dispatch } = useItemCompsCtx();
  if (!tags.length && !loading) return null;
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 max-h-[92px] overflow-y-auto thin-scrollbar"
      data-help="sub-tags"
      aria-busy={loading}
    >
      <span className="cc-caps text-[10px] mr-1">Sub departments</span>
      {tags.map((tag) => (
        <TagBox
          key={tag.name.toLowerCase()}
          tag={tag}
          onTick={(on) =>
            dispatch(tickListSub({ id: listId, sub: tag.name, on }))
          }
        />
      ))}
      {loading &&
        (tags.length ? ["58px"] : ["58px", "46px", "76px", "54px"]).map((w) => (
          <span
            key={w}
            className="inline-flex items-center h-[26px] px-2 rounded-md border border-line_field bg-custom-white"
          >
            <Bar w={w} h={10} />
          </span>
        ))}
    </div>
  );
};

export default SubTags;
