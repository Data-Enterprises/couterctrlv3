// Hooks
import { useEffect, useState } from "react";
import { shallowEqual } from "react-redux";
import { useAppSelector } from "../../../../hooks";

// Utils
import { lpParams, RAIL_SLIDE_MS } from "../utils";
import { metricFor } from "../utils/signals";

/** The Loss Prevention slice, the API connection, the searched week and scope and the user's stores, read where they are used instead of passed down.
 *  The metric is qty while a type with no dollars (No Sale) is picked. */
export const useLossPreventionCtx = () => {
  const lossPrevention = useAppSelector(
    (s) => s.dev.lossPrevention,
    shallowEqual,
  );
  const { apiEnv, url, token } = useAppSelector((s) => s.app);
  const search = useAppSelector((s) => s.search);
  const assignedStores = useAppSelector((s) => s.user.assignedStores);
  // What was searched, else the picker before a search.
  const scope = lossPrevention.searchedScope ?? search;
  return {
    ...lossPrevention,
    metric: metricFor(lossPrevention.typeFilter, lossPrevention.metric),
    apiEnv,
    url,
    token,
    search,
    assignedStores,
    weekDate: scope.singleDate,
    params: { url, token, ...lpParams(scope) },
  };
};

/**
 * A rail that slides in and out, as the help panel and Sales' rails do: it mounts off-screen and slides in on the next
 * frame, and closing slides it out first and tells the caller once it has gone.
 */
export const useSlideRail = (onClose: () => void) => {
  const [shown, setShown] = useState<boolean>(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const close = () => {
    setShown(false);
    window.setTimeout(onClose, RAIL_SLIDE_MS);
  };
  return { shown, close };
};
