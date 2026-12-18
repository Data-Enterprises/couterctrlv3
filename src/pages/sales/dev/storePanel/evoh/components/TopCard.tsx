// Utils
import { DAY_CARD } from "../../utils";

// Interfaces
import type { ReactNode } from "react";

interface TopCardProps {
  title: string;
  /** A figure at the right of the title. */
  aside?: ReactNode;
  helpAnchor: string;
  children: ReactNode;
}

/** One of the three cards above the grid. */
const TopCard = ({ title, aside, helpAnchor, children }: TopCardProps) => (
  <section
    aria-label={title}
    data-help={helpAnchor}
    className={`min-w-0 px-4 pt-2 pb-1.5 text-content ${DAY_CARD}`}
  >
    <div className="flex items-baseline justify-between gap-2 mb-0.5">
      <h3 className="flex-shrink-0 text-[13px] font-bold">{title}</h3>
      {aside}
    </div>
    {children}
  </section>
);

export default TopCard;
