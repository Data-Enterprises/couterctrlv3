// Hooks
import { useCarts } from "../hooks/receipts";
import { useSideNames } from "../hooks/report";

// Utils
import { CARD, TABLE_HEAD } from "../utils";
import { basketFigures, cartGroups, CHARTS, measured, ROWS, SPLIT_COLS } from "./utils";

// Components
import Figures from "../components/Figures";
import CartChart from "./components/CartChart";

/** The carts each list was in: how big they were, and whether a deal brought a bigger one than the regular price did. */
const Baskets = () => {
  const { sums } = useCarts();
  const names = useSideNames();
  const groups = cartGroups(sums, names);

  return (
    <div className="text-content" data-help="baskets">
      <Figures figures={basketFigures(sums, names)} />
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
          {groups.map((g) => (
            <span key={g.key} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-sm ${g.fill}`} />
              {g.label}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-4">
          {CHARTS.map((m) => (
            <CartChart key={m.title} measure={m} groups={groups} />
          ))}
        </div>
        <div className={`pb-2 ${CARD}`}>
          <div className={`${SPLIT_COLS} py-1.5 mx-3.5 mt-2.5 ${TABLE_HEAD}`}>
            <span>The figures</span>
            {groups.map((g) => (
              <span key={g.key} className="truncate text-right">
                {g.label}
              </span>
            ))}
          </div>
          <div className="px-3.5">
            {ROWS.map((m) => (
              <div key={m.title} className={`${SPLIT_COLS} h-[34px] border-b border-line_hair text-[13px] tabular-nums`}>
                <span className="truncate">{m.row ?? m.title}</span>
                {groups.map((g) => (
                  <span key={g.key} className="text-right font-semibold">
                    {measured(m, g.sums)}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Baskets;
