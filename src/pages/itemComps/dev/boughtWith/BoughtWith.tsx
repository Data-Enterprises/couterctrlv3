// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../hooks";
import {
  useAlongItems,
  useAlongLoad,
  useCartSums,
  useStoppedAlong,
} from "../hooks/carts";
import { useSideNames } from "../hooks/report";

// Redux
import { setCompAlongItem } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { sortedAlong } from "../utils/along";
import { alongFigures } from "./utils";

// Interfaces
import type { AlongSort } from "../interfaces";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import Figures from "../components/Figures";
import AlongDetail from "./components/AlongDetail";
import AlongList from "./components/AlongList";

/** What else was in the carts: the items on the left, then what stopped, and the open one by week and store on the right. */
const BoughtWith = () => {
  const { dispatch, alongItem } = useItemCompsCtx();
  const sums = useCartSums();
  const items = useAlongItems();
  const stopped = useStoppedAlong();
  const { state } = useAlongLoad();
  const names = useSideNames();
  const [sort, setSort] = useState<AlongSort>("common");
  const shown = useMemo(() => sortedAlong(items, sort), [items, sort]);
  // What stopped waits for every prior week, and ranks on its share then.
  const ended = useMemo(
    () =>
      state.prior === "in"
        ? sortedAlong(stopped, sort, (i) => i.prior.share)
        : [],
    [stopped, sort, state.prior],
  );
  const open =
    [...shown, ...ended].find((i) => i.code === alongItem) ??
    shown[0] ??
    ended[0];

  return (
    <div
      className="flex-1 min-h-[400px] flex flex-col text-content"
      data-help="bought-with"
    >
      <Figures figures={alongFigures(items, sums, names, state)} />
      <div className="flex-1 min-h-0 flex gap-4 p-4">
        <AlongList
          items={shown}
          stopped={ended}
          prior={state.prior}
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
