// Hooks
import { shallowEqual } from "react-redux";
import { useAppDispatch, useAppSelector } from "../../../../hooks";

// Redux
import { isGroupSearch } from "../../../../features/searchSlice";

// Utils
import { formatGoliathDate, getStoreName } from "../../../../utils";

// Interfaces
import type { CompSearch } from "../../../../interfaces/itemComps";

/** Everything Item Comps reads, in one place: its slice, the API, and the user's stores. */
export const useItemCompsCtx = () => {
  const dispatch = useAppDispatch();
  const state = useAppSelector(
    (s) => ({
      ...s.dev.itemComps,
      url: s.app.url,
      token: s.app.token,
      search: s.search,
      assignedStores: s.user.assignedStores,
    }),
    shallowEqual,
  );
  return { dispatch, ...state };
};

/** Reads the search card's store or group and date, as this page keeps them. */
export const useCardSearch = () => {
  const { search, assignedStores } = useItemCompsCtx();
  return (): CompSearch => {
    const group = isGroupSearch(search.type);
    return {
      group,
      id: group ? search.selectedGroup.id : search.selectedStore.storeid,
      name: group
        ? search.selectedGroup.group_name
        : getStoreName(
            assignedStores,
            search.selectedStore.storeid,
            search.selectedStore.store_name,
          ),
      weekEnding: formatGoliathDate(search.singleDate),
    };
  };
};
