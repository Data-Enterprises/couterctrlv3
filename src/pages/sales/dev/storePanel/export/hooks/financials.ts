// Hooks
import { useState } from "react";
import { useToast } from "../../../../../../components/toasts/hooks/useToast";
import { useSalesCtx } from "../../../hooks";

// API
import {
  getFinancials,
  type FinancialsResponse,
} from "../../../../../../api/financials";

// Interfaces
import type { SalesExportProps } from "../interfaces/index";

/** Financials in the export window: its own dates and stores, and the read when
 *  the search's rows don't cover them. */
export const useFinancialsPick = ({
  storeId,
  startDate,
  endDate,
  group,
  stores,
}: Pick<
  SalesExportProps,
  "storeId" | "startDate" | "endDate" | "group" | "stores"
>) => {
  const {
    financials: searchedRows,
    financialsWindow,
    financialsTruncated,
    financialsLoading,
    url,
    token,
  } = useSalesCtx();
  const toast = useToast();
  // Defaults to the week on screen. Financials is the only one that can answer
  // for a range the page is not showing, and a month of records is the usual
  // ask.
  const [finFrom, setFinFrom] = useState(startDate);
  const [finTo, setFinTo] = useState(endDate);
  // Starts on the store being looked at. A whole group's records should be
  // asked for rather than arrive by default.
  const [finStores, setFinStores] = useState<Set<number>>(
    () => new Set([storeId]),
  );

  /** Narrowing by store needs a group to fetch and more than one store in it. */
  const canFilterStores = !!group && !!stores && stores.length > 1;
  const finTicked = [...finStores];

  /**
   * Fetch the financials rows, or null if the call failed.
   *
   * The only part of an export that can fail — the other presets are built
   * from data already on the page.
   */
  /**
   * The rows the search already brought back, when they answer the question
   * being asked. Null when the dates have been moved off the searched week,
   * which is the one case this has to go and ask.
   */
  const searchedAnswers =
    financialsWindow &&
    financialsWindow.start === finFrom &&
    financialsWindow.end === finTo;

  const fetchFinancials = async (): Promise<FinancialsResponse | null> => {
    if (searchedAnswers) {
      return {
        error: 0,
        success: true,
        record_count: searchedRows.length,
        truncated: financialsTruncated,
        maxRows: 0,
        storeids: [],
        data: searchedRows.filter((r) => finStores.has(r.storeid)),
      };
    }
    // The endpoint takes one store OR one group, never an arbitrary set. So a
    // subset is fetched at group scope and cut down here: one call either way,
    // where asking per store would be a call each.
    const asGroup = finTicked.length !== 1 && canFilterStores;
    try {
      const resp = await getFinancials(
        url,
        token,
        finFrom,
        finTo,
        asGroup ? group!.id : (finTicked[0] ?? storeId),
        asGroup ? 1 : 0,
      );
      const j: FinancialsResponse = resp.data;
      if (j.error !== 0) {
        toast.error(j.msg || "Could not read the financials");
        return null;
      }
      return asGroup
        ? { ...j, data: j.data.filter((r) => finStores.has(r.storeid)) }
        : j;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not read the financials",
      );
      return null;
    }
  };

  const financialsNote = financialsLoading
    ? "Reading the records for this search…"
    : searchedAnswers
      ? `${searchedRows.length.toLocaleString()} records in hand for this week${financialsTruncated ? " (capped)" : ""}`
      : "These dates are outside the search — they will be fetched on download.";

  return {
    finFrom,
    setFinFrom,
    finTo,
    setFinTo,
    finStores,
    setFinStores,
    finTicked,
    canFilterStores,
    financialsNote,
    fetchFinancials,
  };
};
