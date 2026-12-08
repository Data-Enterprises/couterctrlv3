// Utils
import { CARD, SIDES } from "../../utils";

// Interfaces
import type { ReactNode } from "react";
import type { CompTab } from "../../../../../interfaces/itemComps";
import type { CardFigures } from "../interfaces";

// Components
import CardHead from "./CardHead";
import CardSkeleton from "./CardSkeleton";
import ListBlock from "./ListBlock";

interface StatCardProps {
  title: string;
  note?: string;
  tab: CompTab;
  /** Null while they load, which draws bars in their place. */
  figures: CardFigures | null;
  /** How far a long load is, in place of the second list's bars. */
  progress?: ReactNode;
  /** Drawn in place of the figures: a question, or why there are none. */
  children?: ReactNode;
}

/** One of the three cards. Deals, Baskets and Vendors are all this shape, so they read alike. */
const StatCard = ({
  title,
  note,
  tab,
  figures,
  progress,
  children,
}: StatCardProps) => (
  <section
    aria-label={title}
    className={`min-w-0 flex flex-col px-3.5 pt-2.5 pb-1 text-content ${CARD}`}
  >
    <CardHead title={title} note={note} tab={tab} />
    {children ? (
      <div className="flex-1 flex flex-col items-start justify-center gap-2.5 py-2 text-[13px]">
        {children}
      </div>
    ) : figures ? (
      <div>
        {SIDES.map((s) => (
          <ListBlock key={s} side={s} block={figures[s]} />
        ))}
      </div>
    ) : (
      <CardSkeleton label={`Loading ${title}`} progress={progress} />
    )}
  </section>
);

export default StatCard;
