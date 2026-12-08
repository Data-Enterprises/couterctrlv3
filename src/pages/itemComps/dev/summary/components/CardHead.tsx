// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { setCompTab } from "../../../../../features/dev/devItemCompsSlice";

// Interfaces
import type { CompTab } from "../../../../../interfaces/itemComps";

interface CardHeadProps {
  title: string;
  note?: string;
  /** The tab Open goes to. */
  tab: CompTab;
}

/** A card's title, a few words beside it, and Open, which goes to its tab. */
const CardHead = ({ title, note, tab }: CardHeadProps) => {
  const { dispatch } = useItemCompsCtx();
  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <h4 className="text-[14px] font-semibold">{title}</h4>
      <span className="flex-1 truncate text-[12px]">{note}</span>
      <button
        type="button"
        aria-label={`Open ${title}`}
        onClick={() => dispatch(setCompTab(tab))}
        className="px-2.5 py-0.5 rounded-md bg-brand_navy hover:bg-brand_navy_hover text-custom-white text-[12px] font-semibold transition-colors"
      >
        Open
      </button>
    </div>
  );
};

export default CardHead;
