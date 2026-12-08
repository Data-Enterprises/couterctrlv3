// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../hooks";
import { useCarts } from "../hooks/receipts";
import { useSideNames } from "../hooks/report";

// Redux
import { setCompAlongItem } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { alongItems, sortedAlong } from "../utils/along";
import { alongFigures } from "./utils";

// Interfaces
import type { AlongSort } from "../interfaces";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import Figures from "../components/Figures";
import AlongDetail from "./components/AlongDetail";
import AlongList from "./components/AlongList";

/** What else was in the carts: the items on the left, and the open one by week and store on the right. */
const BoughtWith = () => {
  const { dispatch, receiptNames, alongItem } = useItemCompsCtx();
  const { parts, sums } = useCarts();
  const names = useSideNames();
  const [sort, setSort] = useState<AlongSort>("common");
  const items = useMemo(
    () => alongItems(parts, sums, receiptNames),
    [parts, sums, receiptNames],
  );
  const shown = useMemo(() => sortedAlong(items, sort), [items, sort]);
  const open = shown.find((i) => i.code === alongItem) ?? shown[0];

  return (
    <div
      className="flex-1 min-h-[400px] flex flex-col text-content"
      data-help="bought-with"
    >
      <Figures figures={alongFigures(items, sums, names)} />
      <div className="flex-1 min-h-0 flex gap-4 p-4">
        <AlongList
          items={shown}
          open={open?.code}
          sort={sort}
          onSort={setSort}
          onPick={(code) => dispatch(setCompAlongItem(code))}
        />
        {open ? (
          <AlongDetail item={open} />
        ) : (
          <EmptyPrompt
            className="flex-1"
            title="No items"
            description={
              sort === "common"
                ? "Nothing else was in these baskets"
                : `Nothing leans to ${names[sort]} by a point or more`
            }
          />
        )}
      </div>
    </div>
  );
};

export default BoughtWith;
