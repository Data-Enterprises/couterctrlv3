// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../hooks";
import { useCarts } from "../hooks/receipts";
import { useSideNames } from "../hooks/report";

// Utils
import { SIDES } from "../utils";
import { boughtAlong } from "../utils/receipts";

// Components
import AlongList from "./components/AlongList";

/** What else was in each list's carts, most often first, side by side. */
const BoughtWith = () => {
  const { receiptNames } = useItemCompsCtx();
  const { parts, sums } = useCarts();
  const names = useSideNames();
  const top = useMemo(
    () => ({ A: boughtAlong(parts, "A", receiptNames, 25), B: boughtAlong(parts, "B", receiptNames, 25) }),
    [parts, receiptNames],
  );
  const shared = new Set(top.A.map((i) => i.code).filter((code) => top.B.some((b) => b.code === code)));
  const scale = Math.max(0.01, ...SIDES.map((s) => (top[s][0]?.carts ?? 0) / Math.max(1, sums[s].all.carts)));

  return (
    <div className="flex-1 min-h-0 grid grid-cols-2 divide-x divide-line_hair" data-help="bought-with">
      {SIDES.map((side) => (
        <AlongList key={side} side={side} name={names[side]} items={top[side]} carts={sums[side].all.carts} both={sums.both} shared={shared} scale={scale} />
      ))}
    </div>
  );
};

export default BoughtWith;
