// Hooks
import { useState } from "react";
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useItemCompsCtx } from "../../hooks";
import { useLookup, useUpcLookup } from "../../hooks/lookup";

// Redux
import { addListSearch } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { reasonOf } from "../../../../../utils/serverError";
import { addedNote } from "../../utils/lists";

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
