// Hooks
import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../../../hooks";
import { useSalesCtx } from "../../hooks";
import { useWeekWindow } from ".";

// Redux
import { rememberMovement } from "../../../../../features/dev/devSalesCacheSlice";

// Utils
import { fmtRangeLabel } from "../../../../../utils/dateLabels";
import { fetchItemMovement, movementFigures, movementStart } from "../utils/movement";

// Interfaces
import type { ItemMovementRead } from "../interfaces";

/**
 * One item's last 14 days at the open store, ending on the searched week's last
 * day whatever day is picked. Read once per item and week, then kept until the
 * next search.
 *
 * `everyLocation` is for a tab that answers for all the stores under a shared
 * storeid, as the Top 200 does; the rest narrow to the open one.
 */
export const useItemMovement = (code: string, everyLocation = false): ItemMovementRead => {
  const dispatch = useAppDispatch();
  const { url, token, selection } = useSalesCtx();
  const { twEnd } = useWeekWindow();
  const storeid = selection?.storeId ?? 0;
  const storeNumber =
    !everyLocation && selection && selection.storeNumbersForId.length > 1
      ? selection.storeNumber
      : null;
  const key = `${storeid}__${storeNumber ?? "all"}__${code}__${twEnd}`;
  const held = useAppSelector((state) => state.dev.salesCache.movement[key]);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const figures = useMemo(() => (held ? movementFigures(held) : []), [held]);
  const have = held !== undefined;

  useEffect(() => {
    if (have || !storeid) return;
    let live = true;
    setFailedKey(null);
    fetchItemMovement({ url, token, storeid, end: twEnd }, code, storeNumber).then(
      (value) => {
        if (live) dispatch(rememberMovement({ key, value }));
      },
      () => {
        if (live) setFailedKey(key);
      },
    );
    return () => {
      live = false;
    };
  }, [key, have]);

  return {
    status: have ? "ready" : failedKey === key ? "error" : "loading",
    dates: fmtRangeLabel(movementStart(twEnd), twEnd),
    figures,
  };
};
