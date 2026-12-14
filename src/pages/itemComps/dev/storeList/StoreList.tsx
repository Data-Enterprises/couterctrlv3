// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../hooks";
import {
  useSideNames,
  useStoreLabels,
  useStoreSums,
  useWeekLoad,
} from "../hooks/report";

// Redux
import {
  setCompStore,
  setCompStoreSort,
} from "../../../../features/dev/devItemCompsSlice";

// Utils
import { PERF_SORT_HEADER } from "../../../../components-dev/utils";
import { SIDES } from "../utils";
import { plural } from "../utils/lists";
import { addUp, bothOf } from "../utils/report";
import { sortedStores, stoppedStores, STORE_COLS } from "./utils";

// Interfaces
import type { StoreSums } from "../interfaces";

// Components
import ListBadge from "../../../../components-dev/compare/ListBadge";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";
import SortHeader from "../../../../components-dev/SortHeader";
import StoreColFilter from "../../../../components-dev/StoreColFilter";
import StoppedHead from "../components/StoppedHead";
import StoreListHeader from "./components/StoreListHeader";
import StoreRow from "./components/StoreRow";

interface StoreListProps {
  onOpenSearch: () => void;
}

/** A group's stores: the whole group first, then each store's split between the two lists, then the stores that stopped selling them. */
const StoreList = ({ onOpenSearch }: StoreListProps) => {
  const { dispatch, metric, store, storeSort } = useItemCompsCtx();
  const [filter, setFilter] = useState<string>("");
  const stores = useStoreSums();
  const labels = useStoreLabels();
  const names = useSideNames();
  const { state } = useWeekLoad();
  const group = addUp(stores);
  const shown = sortedStores(stores, labels, filter, storeSort, metric);
  // Stopped stores wait for every prior week, or a missing week would list one.
  const ended =
    state.prior === "in"
      ? stoppedStores(stores, labels, filter, metric)
      : [];
  // The store picked can sell neither list once they are changed. It keeps a row, so what is showing has a name.
  const unsold =
    store !== null &&
    !stores.some((s) => s.key === store && bothOf(s.lists.now, metric) !== 0) &&
    !ended.some((s) => s.key === store);
  const row = (s: StoreSums) => (
    <StoreRow
      key={s.key}
      name={labels[s.key]}
      lists={s.lists}
      selected={store === s.key}
      onPick={() => dispatch(setCompStore(s.key))}
    />
  );
  const sort = { col: storeSort, dir: "desc" as const };

  return (
    <div className="cc-panel shadow-lg flex-shrink-0 basis-[33%] min-w-0">
      <StoreListHeader lists={group} onOpenSearch={onOpenSearch} />
      <div className="flex items-center gap-3.5 px-4 py-2 text-[12px] font-semibold text-content">
        {SIDES.map((side) => (
          <span key={side} className="flex items-center gap-1.5 min-w-0">
            <ListBadge side={side} />
            <span className="truncate">{names[side]}</span>
          </span>
        ))}
        <div className="flex-1" />
        {state.now === "in" && (
          <span className="font-medium whitespace-nowrap">
            {plural(shown.length, "store")}
          </span>
        )}
      </div>
      <div
        className={`${STORE_COLS} pl-3.5 pr-3 py-1.5 border-b border-line_hair flex-shrink-0`}
      >
        <span className="flex items-center min-w-0">
          <StoreColFilter value={filter} onApply={setFilter} />
        </span>
        <span className="cc-caps text-[11.5px]">A | B</span>
        <SortHeader
          col="share"
          label="A's share"
          sort={sort}
          onSort={(c) => dispatch(setCompStoreSort(c))}
          className={`${PERF_SORT_HEADER} justify-end`}
        />
        <SortHeader
          col="total"
          label="Total"
          sort={sort}
          onSort={(c) => dispatch(setCompStoreSort(c))}
          className={`${PERF_SORT_HEADER} justify-end`}
        />
      </div>
      {state.now === "loading" ? (
        <SkeletonRows label="Loading stores" rows={12} figures={2} />
      ) : (
        <div className="cc-scroll" data-help="stores">
          {state.now === "in" && (
            <>
              <StoreRow
                name="Whole group"
                strong
                lists={group}
                selected={!store}
                onPick={() => dispatch(setCompStore(null))}
              />
              {unsold && (
                <StoreRow
                  name={labels[store]}
                  lists={
                    stores.find((s) => s.key === store)?.lists ?? addUp([])
                  }
                  selected
                  onPick={() => dispatch(setCompStore(store))}
                />
              )}
              {shown.map(row)}
              {ended.length > 0 && (
                <>
                  <StoppedHead count={ended.length} did="Sold" />
                  {ended.map(row)}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default StoreList;
