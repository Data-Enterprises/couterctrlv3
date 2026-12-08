// Hooks
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useItemCompsCtx } from "../../hooks";

// Redux
import { clearCompList } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { copyToClipboard } from "../../../../../components-dev/utils";
import { chosenCodes, plural } from "../../utils/lists";
import { EDIT_BTN } from "../utils";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

interface EditorFooterProps {
  list: CompList;
}

/** The foot of the editor: how many items are ticked, Copy UPCs and Clear. */
const EditorFooter = ({ list }: EditorFooterProps) => {
  const { dispatch } = useItemCompsCtx();
  const toast = useToast();
  const codes = [...chosenCodes(list)];
  const copy = () =>
    copyToClipboard(codes).then(
      () => toast.success(`${plural(codes.length, "UPC")} copied`),
      () => toast.error("The UPCs couldn't be copied"),
    );

  return (
    <div className="flex items-center gap-1.5 h-[52px] px-4 border-t border-line_field bg-fill_soft flex-shrink-0">
      <span className="flex-1 text-[13px] font-semibold text-content">
        {plural(codes.length, "item")} chosen
      </span>
      <button
        type="button"
        disabled={!codes.length}
        onClick={copy}
        className={EDIT_BTN}
      >
        Copy UPCs
      </button>
      <button
        type="button"
        disabled={!list.searches.length}
        onClick={() => dispatch(clearCompList(list.id))}
        className={EDIT_BTN}
      >
        Clear
      </button>
    </div>
  );
};

export default EditorFooter;
