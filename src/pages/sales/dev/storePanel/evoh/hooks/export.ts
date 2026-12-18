// Hooks
import { useToast } from "../../../../../../components/toasts/hooks/useToast";
import { useSalesCtx } from "../../../hooks";
import { useWeekWindow } from "../../hooks";

// Utils
import { downloadCsv } from "../../../../../../utils/csvExport";
import { exportFileName, fileDateLabel } from "../../utils/files";
import { movementStart } from "../../utils/movement";
import { evohCsv } from "../utils/csv";
import { itemCount } from "../utils/format";

// Interfaces
import type { EvohRow } from "../interfaces";

/** Downloads a list of the open store's items with the KPIs and averages of
 *  those items, named for what it is narrowed to. */
export const useEvohDownload = () => {
  const { selection } = useSalesCtx();
  const { twStart, twEnd } = useWeekWindow();
  const toast = useToast();
  const store = selection?.storeName ?? "";

  return (rows: EvohRow[], scope: string) => {
    downloadCsv(
      evohCsv(rows, {
        store,
        week: { from: twStart, to: twEnd },
        days: { from: movementStart(twEnd), to: twEnd },
        scope,
      }),
      exportFileName(store, `EVOH_${scope}`, fileDateLabel(twStart, twEnd)),
    );
    toast.success(`Exported ${scope}: ${itemCount(rows.length)} with their KPIs and averages`);
  };
};
