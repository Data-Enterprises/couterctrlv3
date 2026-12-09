// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import {
  editCompList,
  setCompSide,
} from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { chosenCodes, listName, plural } from "../../utils/lists";
import { SIDES } from "../../utils";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import ListMenu from "./ListMenu";

interface ShelfRowProps {
  list: CompList;
}

/** One list on the shelf: click it to edit, put it in A or B, or open its ⋯ menu. */
const ShelfRow = ({ list }: ShelfRowProps) => {
  const { dispatch, editing, pair } = useItemCompsCtx();
  return (
    <div
      className={`group flex items-center gap-2 pl-3 pr-3.5 border-l-2 border-b border-b-brand_navy/15 ${
        editing === list.id
          ? "cc-row-selected"
          : "border-l-transparent hover:bg-fill_soft"
      }`}
    >
      <button
        type="button"
        onClick={() => dispatch(editCompList(list.id))}
        className="flex-1 min-w-0 py-3 text-left"
      >
        <span className="block text-[13px] cc-row-title truncate">
          {listName(list)}
        </span>
        <span className="block text-[12px] text-content/95">
          {plural(chosenCodes(list).size, "item")} |{" "}
          {plural(list.searches.length, "search", "searches")}
        </span>
      </button>
      {SIDES.map((side) => (
        <button
          key={side}
          type="button"
          aria-pressed={pair[side] === list.id}
          title={`Use as List ${side}`}
          aria-label={`Use ${listName(list)} as List ${side}`}
          onClick={() => dispatch(setCompSide({ side, id: list.id }))}
          className={`w-[26px] h-[26px] rounded-full text-[12px] font-bold flex-shrink-0 transition-colors ${
            pair[side] === list.id
              ? `${SIDE_FILL[side]} text-custom-white`
              : "bg-custom-white border border-line_field text-content hover:border-brand_slate"
          }`}
        >
          {side}
        </button>
      ))}
      <ListMenu list={list} />
    </div>
  );
};

export default ShelfRow;
