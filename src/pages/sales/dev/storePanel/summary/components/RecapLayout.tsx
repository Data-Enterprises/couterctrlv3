// Utils
import { TRAY } from "../utils/recapGrid";

// Interfaces
import type { ReactNode } from "react";

interface RecapLayoutProps {
  narrow: boolean;
  short: boolean;
  money: ReactNode;
  baskets: ReactNode;
  exceptions: ReactNode;
  hourly: ReactNode;
}

/**
 * Where Summary's four cards sit, whether they hold figures or are still
 * waiting for them. A three column grid: Money, Baskets and Exceptions
 * across the first row; net sales by hour across the whole second, taking
 * the rest of the height. On a narrow panel the first row goes two across
 * with Exceptions under them.
 *
 * Nothing has a fixed height it can be squeezed below: the last row's floor
 * is its own content, so a panel too short scrolls instead of cutting
 * anything off, and nothing pushes sideways.
 */
const RecapLayout = ({
  narrow,
  short,
  money,
  baskets,
  exceptions,
  hourly,
}: RecapLayoutProps) => (
  <div
    className={`${TRAY} h-full min-h-0 overflow-y-auto thin-scrollbar flex flex-col ${
      short ? "p-2.5" : "p-3.5"
    }`}
  >
    <div
      className={`grid flex-1 ${short ? "gap-2.5" : "gap-3.5"} ${
        narrow
          ? "grid-cols-2 grid-rows-[auto_auto_minmax(min-content,1fr)]"
          : "grid-cols-3 grid-rows-[auto_minmax(min-content,1fr)]"
      }`}
    >
      {money}
      {baskets}
      <div className={narrow ? "col-span-2 min-w-0" : "min-w-0"}>
        {exceptions}
      </div>
      <div className={`${narrow ? "col-span-2" : "col-span-3"} min-w-0`}>
        {hourly}
      </div>
    </div>
  </div>
);

export default RecapLayout;
