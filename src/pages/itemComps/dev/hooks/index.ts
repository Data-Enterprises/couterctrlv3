// Hooks
import { shallowEqual } from "react-redux";
import { useAppDispatch, useAppSelector } from "../../../../hooks";

// Redux
import { isGroupSearch } from "../../../../features/searchSlice";
import { startComps } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { formatGoliathDate, getStoreName } from "../../../../utils";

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

/** Takes the search bar's store or group and date as this page's own. */
export const useStartComps = () => {
  const { dispatch, search, assignedStores } = useItemCompsCtx();
  return () => {
    const group = isGroupSearch(search.type);
    dispatch(
      startComps({
        group,
        id: group ? search.selectedGroup.id : search.selectedStore.storeid,
        name: group
          ? search.selectedGroup.group_name
          : getStoreName(assignedStores, search.selectedStore.storeid, search.selectedStore.store_name),
        weekEnding: formatGoliathDate(search.singleDate),
      }),
    );
  };
};
