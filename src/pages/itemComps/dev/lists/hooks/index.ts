// Hooks
import { useEffect, useMemo, useState, type RefObject } from "react";
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useItemCompsCtx } from "../../hooks";
import { useLookup, useUpcLookup } from "../../hooks/lookup";
import { usePeriods } from "../../hooks/report";

// Redux
import { addListSearch } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { reasonOf } from "../../../../../utils/serverError";
import { addedNote, foundCodes } from "../../utils/lists";
import { weekLoad } from "../../utils/report";
import { subTags } from "../utils";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

/** Closes a pop-up on a click outside `ref`, or on Escape. */
export const useDismiss = (
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
};

/** The editor's name search. `busy` is the text being searched, `nothing` the last text that found no items. */
export const useNameSearch = (listId: string) => {
  const { dispatch } = useItemCompsCtx();
  const lookup = useLookup();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [nothing, setNothing] = useState<string | null>(null);

  const search = async (text: string) => {
    const label = text.trim().toLowerCase();
    setBusy(label);
    setNothing(null);
    try {
      const found = await lookup({ searchString: label });
      if (!found) return;
      if (found.items.length)
        dispatch(
          addListSearch({
            id: listId,
            search: { label, kind: "name", ...found },
          }),
        );
      else setNothing(label);
    } catch (err) {
      toast.error(`"${label}" didn't search: ${reasonOf(err)}`);
    } finally {
      setBusy(null);
    }
  };

  return { busy, nothing, search, clearNothing: () => setNothing(null) };
};

/** The open list's sub departments, which come with its items' sales, and whether any are still to come. */
export const useListSubs = (list: CompList) => {
  const { subs, weekRows, failedWeeks } = useItemCompsCtx();
  const periods = usePeriods();
  const { searches } = list;

  const tags = useMemo(() => subTags(list, subs), [list, subs]);
  const { now, prior } = useMemo(
    () =>
      weekLoad(weekRows, failedWeeks, periods, foundCodes({ searches })).state,
    [weekRows, failedWeeks, periods, searches],
  );
  return {
    tags,
    loading: now === "loading" || prior === "loading",
    failed: now === "failed" || prior === "failed",
  };
};

/** Adds pasted or uploaded UPCs to a list, checking which of them sold. True once they are in. */
export const useAddUpcs = (listId: string) => {
  const { dispatch } = useItemCompsCtx();
  const lookup = useUpcLookup();
  const toast = useToast();
  const [adding, setAdding] = useState<boolean>(false);

  const add = async (upcs: string[], label: string) => {
    setAdding(true);
    try {
      const found = await lookup(upcs);
      if (!found) return false;
      dispatch(
        addListSearch({
          id: listId,
          search: { label, kind: "upcs", ...found },
        }),
      );
      toast.success(addedNote(found.items));
      return true;
    } catch (err) {
      toast.error(`The UPCs weren't added: ${reasonOf(err)}`);
      return false;
    } finally {
      setAdding(false);
    }
  };

  return { adding, add };
};
