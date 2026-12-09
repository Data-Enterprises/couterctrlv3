// Hooks
import { useRef, useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useDismiss } from "../hooks";

// Redux
import {
  clearCompList,
  copyCompList,
  removeCompList,
} from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { listName } from "../../utils/lists";
import { MENU_ITEM } from "../utils";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import { EllipsisHorizontalIcon } from "@heroicons/react/20/solid";
import {
  BackspaceIcon,
  DocumentDuplicateIcon,
  TrashIcon,
} from "@heroicons/react/16/solid";

interface ListMenuProps {
  list: CompList;
}

/** A list's ⋯ on the shelf: Duplicate, Clear items and Delete list. The last list can't be deleted. */
const ListMenu = ({ list }: ListMenuProps) => {
  const { dispatch, lists } = useItemCompsCtx();
  const [open, setOpen] = useState<boolean>(false);
  const box = useRef<HTMLDivElement>(null);
  useDismiss(box, open, () => setOpen(false));

  const pick = (run: () => void) => () => {
    setOpen(false);
    run();
  };

  return (
    <div ref={box} className="relative flex-shrink-0 ml-1">
      <button
        type="button"
        aria-label={`${listName(list)} actions`}
        aria-expanded={open}
        title="List actions"
        onClick={() => setOpen((o) => !o)}
        className={`w-[26px] h-[26px] rounded-md flex items-center justify-center text-content hover:bg-fill_muted ${open ? "bg-fill_muted" : ""}`}
      >
        <EllipsisHorizontalIcon className="w-4 h-4" />
      </button>
      {open && (
        <div className="cc-dropdown right-0 z-20 w-[170px] py-1" role="menu">
          <button
            type="button"
            role="menuitem"
            className={MENU_ITEM}
            onClick={pick(() =>
              dispatch(
                copyCompList({ id: list.id, name: `${listName(list)} copy` }),
              ),
            )}
          >
            <DocumentDuplicateIcon className="w-4 h-4" />
            Duplicate
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!list.searches.length}
            className={MENU_ITEM}
            onClick={pick(() => dispatch(clearCompList(list.id)))}
          >
            <BackspaceIcon className="w-4 h-4" />
            Clear items
          </button>
          <div className="my-1 border-t border-line_hair" />
          <button
            type="button"
            role="menuitem"
            disabled={lists.length < 2}
            title={lists.length < 2 ? "There's always one list" : undefined}
            className={MENU_ITEM}
            onClick={pick(() => dispatch(removeCompList(list.id)))}
          >
            <TrashIcon className="w-4 h-4" />
            Delete list
          </button>
        </div>
      )}
    </div>
  );
};

export default ListMenu;
