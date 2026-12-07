// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { setCompView, swapCompSides } from "../../../../../features/dev/devItemCompsSlice";

// Components
import { ArrowsRightLeftIcon } from "@heroicons/react/16/solid";
import ListPill from "./ListPill";

/** The two lists being compared: change either, swap them, or go back and edit them. */
const ListBar = () => {
  const { dispatch } = useItemCompsCtx();
  return (
    <div data-help="list-bar" className="flex items-center gap-2.5 h-12 px-4 border-b border-line_hair flex-shrink-0">
      <ListPill side="A" />
      <span className="text-[12px] text-content">vs</span>
      <ListPill side="B" />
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
        onClick={() => dispatch(setCompView("lists"))}
        className="cc-btn-outline text-[12px] text-content flex-shrink-0"
      >
        Edit lists
      </button>
    </div>
  );
};

export default ListBar;
