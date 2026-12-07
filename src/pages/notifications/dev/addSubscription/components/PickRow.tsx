// Interfaces
import type { PickItem } from "../interfaces";

interface PickRowProps {
  item: PickItem;
  selected: boolean;
  disabled: boolean;
  onPick: () => void;
}

/** One choice in a pick list: its label and a second line. */
const PickRow = ({ item, selected, disabled, onPick }: PickRowProps) => (
  <button
    type="button"
    role="option"
    aria-selected={selected}
    disabled={disabled}
    onClick={onPick}
    className={`w-full text-left px-2.5 py-1.5 border-l-2 block transition-colors disabled:opacity-50 ${
      selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
  >
    <span className="block text-[12px] font-medium text-content truncate">
      {item.label}
    </span>
    {item.sublabel && (
      <span className="block text-[10.5px] text-content/95 truncate">
        {item.sublabel}
      </span>
    )}
  </button>
);

export default PickRow;
