// Interfaces
import type { ReactNode } from "react";

// Components
import { ChevronDownIcon } from "@heroicons/react/20/solid";

interface TicketGroupProps {
  name: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** A folding group in a ticket list: a header that stays on top with its count, then its rows while open. */
const TicketGroup = ({
  name,
  count,
  open,
  onToggle,
  children,
}: TicketGroupProps) => (
  <div>
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="sticky top-0 z-[1] flex h-8 w-full items-center gap-1.5 border-b border-line_hair bg-fill_soft px-3 text-content"
    >
      <ChevronDownIcon
        className={`h-3.5 w-3.5 flex-none transition-transform motion-reduce:transition-none ${
          open ? "" : "-rotate-90"
        }`}
      />
      <span className="flex-1 text-left text-[12px] font-semibold">{name}</span>
      <span className="text-[11px] font-semibold tabular-nums">{count}</span>
    </button>
    {open && children}
  </div>
);

export default TicketGroup;
