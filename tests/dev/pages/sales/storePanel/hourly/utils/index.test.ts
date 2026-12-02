import { describe, expect, it } from "vitest";
import { sideBySideRows } from "@/pages/sales/dev/storePanel/hourly/utils";
import type { HourlySale } from "@/interfaces";

/*
 * The store-against-store hours: every hour either store traded, handed to the
 * shared Hours compare against each store's last week.
 */

const hr = (hour: number, sales: number) =>
  ({ hour, total_sales: sales, total_tax: 0, qty: 1, sale_date: "2026-11-09" }) as HourlySale;

describe("sideBySideRows", () => {
  it("hands the shared view each store's hour against its last week, with no tick for a store with no last week", () => {
    const rows = sideBySideRows(
      { tw: [{ ...hr(9, 100), transactions: 4 }, hr(10, 50)], lw: [hr(9, 80)] },
      { tw: [hr(10, 70), hr(11, 30)], lw: [] },
      "sales",
    );
    expect(rows.map((r) => r.label)).toEqual(["9a", "10a", "11a"]);
    expect(rows[0]).toMatchObject({ mine: 100, theirs: 0, mineUsual: 80, theirsUsual: null, mineTrans: 4 });
    expect(rows[1]).toMatchObject({ mine: 50, theirs: 70, mineUsual: 0 });
  });
});
