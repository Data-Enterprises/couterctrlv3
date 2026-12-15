import { describe, expect, it } from "vitest";
import { basketCounts, basketScope, lineKind, lineShown, listLines, seenBaskets, shortDate } from "@/pages/itemComps/dev/baskets/seeBaskets/utils";
import type { TransactionListItem } from "@/interfaces";

const line = (sale: string, code: string, price_type: string, qty: number, total_sales: number, more: Partial<TransactionListItem> = {}) =>
  ({ sale_id: sale, storeid: 10, store_number: "010", sale_date: "2026-12-06", terminal: "3", line_number: 1, product_code: code, price_type, qty, weight: 0, total_sales, total_rounded_tax: 0, ...more }) as TransactionListItem;
const prices = { "10|010|1": 5 };

describe("see baskets", () => {
  it("tells deal from regular as the basket figures do: a deal within 2 cents of regular took nothing off", () => {
    expect(lineKind(line("s", "1", "REG", 1, 5), prices)).toBe("regular");
    expect(lineKind(line("s", "1", "Sale", 1, 4), prices)).toBe("deal");
    expect(lineKind(line("s", "1", "TPR", 2, 9.97), prices)).toBe("regular");
    expect(lineKind(line("s", "1", "COST", 1, 4), prices)).toBe("other");
    // With no regular price known, a deal type is a deal.
    expect(lineKind(line("s", "2", "Sale", 1, 9), prices)).toBe("deal");
  });

  it("makes a basket of each sale that bought the list, before tax, biggest first", () => {
    const baskets = seenBaskets(
      [
        line("10-100-3-12-6-2026", "1", "Sale", 1, 4.4, { total_rounded_tax: 0.4 }),
        line("10-100-3-12-6-2026", "9", "REG", 2, 6, { line_number: 2 }),
        line("10-101-2-12-6-2026", "8", "REG", 136, 615.76, { line_number: 2 }),
        line("10-101-2-12-6-2026", "1", "REG", 1, 5),
        // A payment has no code, and a basket without the list is not one of its baskets.
        line("10-101-2-12-6-2026", "", "", 0, 620.76, { line_number: 3 }),
        line("10-102-1-12-6-2026", "9", "REG", 1, 3),
      ],
      new Set(["1"]),
      prices,
      null,
    );
    expect(baskets.map((b) => [b.saleId, b.kind, b.items, b.spend])).toEqual([
      ["101", "regular", 137, 620.76],
      ["100", "deal", 3, 10],
    ]);
    expect(baskets[0].lines.map((l) => l.product_code)).toEqual(["1", "8"]);
    expect(basketCounts(baskets)).toEqual({ all: 2, deal: 1, regular: 1 });
  });

  it("keeps to the shop picked when two share a store id", () => {
    const lines = [line("a", "1", "REG", 1, 5), line("b", "1", "REG", 1, 5, { store_number: "011" })];
    expect(seenBaskets(lines, new Set(["1"]), prices, "011").map((b) => b.id)).toEqual(["b"]);
  });

  it("looks at the store picked, or the store searched, and not at a whole group", () => {
    const store = { group: false, id: 10, name: "MAPLE", weekEnding: "2026-12-05" };
    expect(basketScope(store, null)).toEqual({ storeid: 10, storeNumber: null });
    expect(basketScope({ ...store, group: true }, null)).toBeNull();
    expect(basketScope({ ...store, group: true }, "12|012")).toEqual({ storeid: 12, storeNumber: "012" });
    expect(shortDate("2026-12-06T00:00:00")).toBe("12/06");
  });

  it("finds receipt lines by code or description, and keeps to the list's when asked", () => {
    const lines = [line("s", "1", "REG", 1, 5, { product_description: "FOLGERS CLASSIC" }), line("s", "8", "REG", 1, 3, { product_description: "MILK 2%" })];
    const codes = new Set(["1"]);
    expect(lines.filter(lineShown("milk", false, codes)).map((l) => l.product_code)).toEqual(["8"]);
    expect(lines.filter(lineShown("", true, codes)).map((l) => l.product_code)).toEqual(["1"]);
    expect(lines.filter(lineShown("milk", true, codes))).toEqual([]);
    expect(listLines(lines, codes)).toBe(1);
  });
});
