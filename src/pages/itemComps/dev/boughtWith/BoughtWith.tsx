// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../hooks";
import { useCarts } from "../hooks/receipts";
import { useSideNames } from "../hooks/report";

// Utils
import { CARD, SIDES, TABLE_HEAD } from "../utils";
import { ALONG_COLS, alongFigures, alongItems, alongScale, sortedAlong } from "./utils";

// Interfaces
import type { AlongSort } from "./interfaces";

// Components
import Figures from "../components/Figures";
import Segments from "../components/Segments";
import SideDot from "../components/SideDot";
import AlongRow from "./components/AlongRow";

/** What else was in the carts: one list of items, with both lists' shares on one scale. */
const BoughtWith = () => {
  const { receiptNames } = useItemCompsCtx();
  const { parts, sums } = useCarts();
  const names = useSideNames();
  const [sort, setSort] = useState<AlongSort>("common");
  const items = useMemo(() => alongItems(parts, sums, receiptNames), [parts, sums, receiptNames]);
  const shown = sortedAlong(items, sort);
  const scale = alongScale(items);

  return (
    <div className="flex flex-col gap-4 text-content" data-help="bought-with">
      <Figures className={CARD} figures={alongFigures(items, sums, names)} />
      <div className={`pb-2 ${CARD}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3.5 py-2.5 text-[12px]">
          <span className="text-[14px] font-bold">In the same carts</span>
          <Segments
            label="Order"
            options={[{ value: "common", label: "Most common" }, ...SIDES.map((s) => ({ value: s, label: `Leans ${names[s]}` }))]}
            value={sort}
            onPick={setSort}
          />
          <div className="flex-1" />
          {SIDES.map((s) => (
            <span key={s} className="flex items-center gap-1.5">
              <SideDot side={s} />
              Share of {names[s]} carts
            </span>
          ))}
        </div>
        <div className={`${ALONG_COLS} py-1.5 mx-3.5 ${TABLE_HEAD}`}>
          <span>#</span>
          <span>Item</span>
          <span className="flex justify-between">
            {[0, 1, 2, 3, 4].map((q) => (
              <span key={q}>{(scale / 4) * q}%</span>
            ))}
          </span>
          {SIDES.map((s) => (
            <span key={s} className="truncate text-right">
              {names[s]}
            </span>
          ))}
          <span className="text-right">Leans</span>
        </div>
        <div className="px-3.5">
          {shown.map((i, n) => (
            <AlongRow key={i.code} item={i} rank={n + 1} scale={scale} names={names} />
          ))}
          {!shown.length && <p className="px-2 py-2.5 text-[12px]">Nothing else was in these carts.</p>}
        </div>
      </div>
    </div>
  );
};

export default BoughtWith;
