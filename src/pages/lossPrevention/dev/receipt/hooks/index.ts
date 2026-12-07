// Hooks
import { useEffect, useState } from "react";
import { useLossPreventionCtx } from "../../hooks";

// API
import { getCashierTransaction } from "../../../../../api/lossPrevention";

// Utils
import { reasonOf } from "../../../../../utils/serverError";

// Interfaces
import type { TransactionListItem } from "../../../../../interfaces";

/** One transaction's whole receipt: every line of the basket, read when it opens. */
export const useReceipt = (saleId: string, saleDate: string, storeId: number) => {
  const { url, token } = useLossPreventionCtx();
  const [lines, setLines] = useState<TransactionListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError(null);
    getCashierTransaction(url, token, saleDate, saleId, storeId)
      .then((resp) => {
        if (!live) return;
        const j = resp.data;
        if (j.error === 0) setLines(j.transaction ?? []);
        else setError(j.msg || "The receipt could not be read");
      })
      .catch((err) => live && setError(reasonOf(err)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [url, token, saleId, saleDate, storeId]);

  return { lines, loading, error };
};
