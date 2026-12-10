// Hooks
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAppDispatch } from "../../hooks";

// Redux
import { setItemReportHandoff } from "../../features/dev/devItemReportSlice";

// API
import { getAllUsers } from "../../api/user";

// Utils
import { normalizeProductCode } from "../../utils/productCode";
import { pickUsers } from "../utils";

// Interfaces
import type { User } from "../../interfaces";
import type { CriticalHandoffInput, PickUser } from "../interfaces";

/**
 * "See item actions" — the hop from a graded page into Item Actions.
 *
 * The performance pages decide *what* is wrong; Item Actions says what to do
 * about it. Until now the only bridge between them was exporting a CSV and
 * uploading it again, which is a lot of ceremony for a question the app already
 * has the answer to.
 *
 * The list travels through Redux rather than the URL. A critical department can
 * run to several hundred UPCs, which is far past what a query string will carry
 * — and the codes are only meaningful next to the store and week they were
 * graded in, so a link that survived a paste into someone else's browser would
 * be a liability rather than a feature.
 *
 * **Nothing is re-graded on arrival.** The caller passes items it has already
 * graded, because it is the only thing that knows which metric and threshold
 * were on screen. Re-deriving severity here would let the report disagree with
 * the chip the user just clicked.
 *
 * Dates are deliberately absent from the payload. Both sides read `singleDate`
 * off `searchSlice` and derive their own seven-day week from it, so the windows
 * match by construction instead of by being copied in step.
 */
export const useCriticalReport = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useCallback(
    ({
      storeId,
      items,
      grade,
      window,
      rows,
      sourceLabel,
      basisLabel,
    }: CriticalHandoffInput) => {
      // Deduped because the same UPC can appear on more than one source row —
      // an item sold on several days, or under more than one price type.
      const upcs = [
        ...new Set(
          (items ?? []).map((i) => normalizeProductCode(i.productCode)),
        ),
      ];
      // Blank departments are dropped rather than passed through: an empty
      // string matches nothing on the far side, and one unmatched name would
      // widen the read back out to every department without saying so.
      const departments = [
        ...new Set(
          (items ?? []).map((i) => i.dept).filter((d) => d.length > 0),
        ),
      ];

      dispatch(
        setItemReportHandoff({
          storeId,
          upcs,
          departments,
          grade,
          window,
          rows,
          sourceLabel,
          basisLabel,
        }),
      );
      navigate("/item-report");
    },
    [dispatch, navigate],
  );
};

/**
 * Who Sign in as can pick, read once when the window opens. Null while it
 * loads; empty if the read fails, when a username can still be typed.
 */
export const usePickUsers = (url: string, token: string, me: string): PickUser[] | null => {
  const [users, setUsers] = useState<PickUser[] | null>(null);
  useEffect(() => {
    let live = true;
    getAllUsers(url, token)
      .then((resp) => {
        if (live) setUsers(resp.data?.error === 0 ? pickUsers((resp.data.users ?? []) as User[], me) : []);
      })
      .catch(() => {
        if (live) setUsers([]);
      });
    return () => {
      live = false;
    };
  }, [url, token, me]);
  return users;
};
