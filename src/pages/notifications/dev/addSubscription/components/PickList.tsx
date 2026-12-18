// Hooks
import { useState, type ReactNode } from "react";

// Utils
import { matchItems } from "../utils";

// Interfaces
import type { PickItem } from "../interfaces";

// Components
import TextFilter from "../../../../../components-dev/filters/TextFilter";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";
import PickRow from "./PickRow";

interface PickListProps {
  label: string;
  items: PickItem[];
  selected: number | null;
  onPick: (id: number) => void;
  placeholder: string;
  /** Said when nothing is on offer at all. */
  empty: string;
  /** The items haven't been read yet: rows in bars in place of the list. */
  loading?: boolean;
  disabled?: boolean;
  /** Beside the caption, e.g. the Every store box. */
  aside?: ReactNode;
}

/** A captioned, searchable list to pick one item from, with the pick named beside the caption. */
const PickList = ({
  label,
  items,
  selected,
  onPick,
  placeholder,
  empty,
  loading = false,
  disabled = false,
  aside,
}: PickListProps) => {
  const [search, setSearch] = useState("");
  const shown = matchItems(items, search);
  const picked = items.find((i) => i.id === selected)?.label;

  return (
    <div className="flex flex-col min-w-0">
      <div className="flex items-center gap-2 mb-1 min-h-[20px]">
        <span className="cc-caps text-[10.5px]">{label}</span>
        {picked && !disabled && (
          <span className="text-[11px] font-medium text-brand_navy truncate">
            {picked}
          </span>
        )}
        {aside && <span className="ml-auto">{aside}</span>}
      </div>
      <div className="flex mb-1.5">
        <TextFilter value={search} onChange={setSearch} placeholder={placeholder} />
      </div>
      <div
        role="listbox"
        aria-label={label}
        className="border border-line_field rounded-md bg-custom-white overflow-y-auto thin-scrollbar h-[168px] divide-y divide-line_hair"
      >
        {shown.map((item) => (
          <PickRow
            key={item.id}
            item={item}
            selected={item.id === selected}
            disabled={disabled}
            onPick={() => onPick(item.id)}
          />
        ))}
        {loading && items.length === 0 ? (
          <SkeletonRows label={`Loading ${label.toLowerCase()} list`} rows={5} figures={0} subline />
        ) : null}
        {shown.length === 0 && !loading && (
          <div className="px-2.5 py-2 text-[11.5px] text-content/95">
            {items.length ? "No matches" : empty}
          </div>
        )}
      </div>
    </div>
  );
};

export default PickList;
