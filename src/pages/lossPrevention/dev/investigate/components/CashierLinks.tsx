// Components
import { ChevronRightIcon } from "@heroicons/react/20/solid";

interface CashierLinksProps {
  title: string;
  links: { cashier: string; name: string; what: string }[];
  note?: string;
  onOpen: (cashier: string, name: string) => void;
}

/** The way into each cashier's own investigation: their name and the store-level figure, nothing about the person. */
const CashierLinks = ({ title, links, note, onOpen }: CashierLinksProps) => (
  <div className="flex flex-col gap-1.5 min-w-0">
    <span className="cc-caps text-[10px]">{title}</span>
    {links.map((l) => (
      <button
        key={l.cashier}
        type="button"
        onClick={() => onOpen(l.cashier, l.name)}
        className="flex items-center gap-3 px-3 py-2 rounded-md border border-line_field hover:bg-fill_soft text-left min-w-0"
      >
        <span className="text-[13px] font-bold text-content">{l.name}</span>
        <span className="text-[12px] text-content/95 truncate">{l.what}</span>
        <span className="ml-auto flex items-center gap-1 text-[12px] font-semibold text-content whitespace-nowrap">
          Open investigation
          <ChevronRightIcon className="w-3.5 h-3.5 text-brand_navy" />
        </span>
      </button>
    ))}
    {note && <p className="text-[12px] leading-snug text-content/95">{note}</p>}
  </div>
);

export default CashierLinks;
