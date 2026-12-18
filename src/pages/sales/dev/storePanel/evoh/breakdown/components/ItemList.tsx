// Interfaces
import type { BreakdownItem } from "../interfaces";

// Components
import RailSection from "../../components/RailSection";

interface ItemListProps {
  title: string;
  items: BreakdownItem[];
  onOpen: (code: string) => void;
}

/** A few items worth a look, each opening in the slide-out. Left out when there
 *  are none. */
const ItemList = ({ title, items, onOpen }: ItemListProps) =>
  items.length > 0 && (
    <RailSection title={title}>
      {items.map(({ row, note, figure, red }) => (
        <button
          key={row.code}
          type="button"
          onClick={() => onOpen(row.code)}
          className="w-full flex items-center gap-2.5 py-[5px] border-b border-line_hair text-left tabular-nums hover:bg-brand_navy/[0.04] transition-colors"
        >
          <span className="flex-1 min-w-0">
            <span className="block truncate text-[12.5px] font-semibold">{row.name}</span>
            <span className="block truncate text-[11.5px]">{note}</span>
          </span>
          <span
            className={`flex-shrink-0 text-[13px] font-semibold ${
              red ? "text-severity_critical_text" : ""
            }`}
          >
            {figure}
          </span>
        </button>
      ))}
    </RailSection>
  );

export default ItemList;
