// Interfaces
import type { PickItem } from "../interfaces";

// Components
import PickList from "./PickList";

interface StoreSectionProps {
  items: PickItem[];
  /** A storeid, "every", or null before one is picked. */
  store: number | "every" | null;
  /** Every store is offered only when caller and subscriber are both developer level. */
  canEvery: boolean;
  onPick: (storeid: number) => void;
  onEvery: (every: boolean) => void;
}

/** Which store the emails are about: one store, or (developer level only) every store. */
const StoreSection = ({ items, store, canEvery, onPick, onEvery }: StoreSectionProps) => (
  <PickList
    label="Store"
    items={items}
    selected={typeof store === "number" ? store : null}
    onPick={onPick}
    placeholder="Search store…"
    empty="No stores to choose from."
    disabled={store === "every"}
    aside={
      canEvery && (
        <label className="flex items-center gap-1.5 text-[11.5px] font-medium text-content cursor-pointer">
          <input
            type="checkbox"
            className="cc-checkbox"
            checked={store === "every"}
            onChange={(e) => onEvery(e.target.checked)}
          />
          Every store
        </label>
      )
    }
  />
);

export default StoreSection;
