// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import {
  removeCompList,
  renameCompList,
} from "../../../../../features/dev/devItemCompsSlice";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import { TrashIcon } from "@heroicons/react/16/solid";
import PopupTipButton from "../../../../../components-dev/PopupTipButton";

interface EditorHeaderProps {
  list: CompList;
}

/** The editor's navy header: the list's name, to type over, where it stands in the pair, and Delete. */
const EditorHeader = ({ list }: EditorHeaderProps) => {
  const { dispatch, pair } = useItemCompsCtx();
  const place =
    pair.A === list.id
      ? "List A"
      : pair.B === list.id
        ? "List B"
        : "Not in A or B";
  return (
    <div className="flex items-center gap-2.5 h-11 px-4 bg-brand_navy rounded-t-xl flex-shrink-0">
      <input
        value={list.name}
        onChange={(e) =>
          dispatch(renameCompList({ id: list.id, name: e.target.value }))
        }
        placeholder="Name this list"
        aria-label="List name"
        maxLength={40}
        className="w-[280px] h-[26px] -ml-2 px-2 rounded border border-custom-white/20 focus:border-custom-white/40 bg-transparent outline-none text-[14px] font-bold text-custom-white placeholder:text-custom-white/70"
      />
      <span
        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
          place === "List A"
            ? "bg-custom-white text-brand_navy"
            : place === "List B"
              ? "bg-compare_b text-custom-white"
              : "bg-custom-white/15 text-custom-white"
        }`}
      >
        {place}
      </span>
      <div className="flex-1" />
      <PopupTipButton
        label="Delete list"
        onClick={() => dispatch(removeCompList(list.id))}
      >
        <TrashIcon className="w-4 h-4" />
      </PopupTipButton>
    </div>
  );
};

export default EditorHeader;
