// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { tickListItems } from "../../../../../features/dev/devItemCompsSlice";

// Interfaces
import type { FoundTag } from "../interfaces";

// Components
import TagBox from "./TagBox";

interface FoundTagsProps {
  listId: string;
  tags: FoundTag[];
}

/** How names found the list's items, to leave out the ones only a discount did. Not shown when there are none. */
const FoundTags = ({ listId, tags }: FoundTagsProps) => {
  const { dispatch } = useItemCompsCtx();
  if (!tags.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-help="found-tags">
      <span className="cc-caps text-[10px] mr-1">Found by</span>
      {tags.map((tag) => (
        <TagBox
          key={tag.name}
          tag={tag}
          onTick={(on) =>
            dispatch(tickListItems({ id: listId, codes: tag.codes, on }))
          }
        />
      ))}
    </div>
  );
};

export default FoundTags;
