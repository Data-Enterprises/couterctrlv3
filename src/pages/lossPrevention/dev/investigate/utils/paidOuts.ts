// API
import { getCashierTable } from "../../../../../api/lossPrevention";

// Utils
import { fetchAllPages } from "../../../../../utils/paging";

// Interfaces
import type { LpPaidOut } from "../../../../../features/dev/devLossPreventionSlice";

/** One row of the cashier table's description search. */
interface TableRow {
  sale_id: string;
  sale_date: string;
  terminal: number | string;
  cashier_number: number | string | null;
  cashier_name: string | null;
  product_description: string | null;
  total_sales: number | null;
}

/** The text a paid out's one line reads. */
const PAID_OUT = "Paid out";

/**
 * One store's paid outs for a window: the cashier table's description search for "Paid out", every page. A paid out
 * is a one-line receipt typed as a sale, so the exception lines never carry it. "No records" is a week without any.
 */
export const loadPaidOuts = async (url: string, token: string, storeId: number, start: string, end: string): Promise<LpPaidOut[]> => {
  const call = (page: number) => getCashierTable(url, token, start, end, 0, storeId, 1, ["description"], page, PAID_OUT);
  const first = await call(1);
  const j = first.data;
  if (j.error !== 0) {
    if (/no records/i.test(j.msg ?? "")) return [];
    throw new Error(j.msg || "Paid outs could not be read");
  }
  const rows: TableRow[] = await fetchAllPages(j, j.transactions ?? [], async (page) => {
    try {
      const r = await call(page);
      return r.data.error === 0 ? (r.data.transactions ?? []) : [];
    } catch {
      return [];
    }
  });
  return rows
    .filter((r) => /paid\s*out/i.test(r.product_description ?? ""))
    .map((r) => ({
      sale_id: r.sale_id,
      sale_date: String(r.sale_date).slice(0, 10),
      terminal: r.terminal,
      cashier_number: r.cashier_number,
      cashier_name: r.cashier_name,
      amount: Math.abs(r.total_sales ?? 0),
    }));
};
