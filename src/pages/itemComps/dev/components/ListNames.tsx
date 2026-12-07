// Utils
import { SIDES } from "../utils";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";

// Components
import ListBadge from "../../../../components-dev/compare/ListBadge";

interface ListNamesProps {
  names: Record<Side, string>;
  onChange: (names: Record<Side, string>) => void;
  onEnter: () => void;
}

/** The search card's two name boxes: what to find for List A and for List B. */
const ListNames = ({ names, onChange, onEnter }: ListNamesProps) => (
  <div className="flex flex-col gap-2" data-help="list-names">
    {SIDES.map((side) => (
      <label key={side} className="flex flex-col gap-1">
        <span className="flex items-center gap-1.5 text-[13px] font-medium">
          <ListBadge side={side} />
          List {side}
        </span>
        <input
          value={names[side]}
          onChange={(e) => onChange({ ...names, [side]: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter") onEnter();
          }}
          placeholder={side === "A" ? "Item name, such as coke" : "Item name, such as pepsi"}
          className="w-full px-3 py-2 rounded-md border border-line_strong bg-custom-white text-sm text-content placeholder:text-brand_placeholder"
        />
      </label>
    ))}
  </div>
);

export default ListNames;
