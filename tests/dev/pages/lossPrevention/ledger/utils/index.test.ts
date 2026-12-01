import { describe, expect, it } from "vitest";
import { sortValueOf, visibleStores } from "@/pages/lossPrevention/dev/ledger/utils";
import { formatMeasure } from "@/pages/lossPrevention/dev/utils";
import { leadTypeByStore, nameStores } from "@/pages/lossPrevention/dev/utils/signals";
import { weekLabelOf } from "@/pages/lossPrevention/dev/utils/days";
import type { Signal } from "@/pages/lossPrevention/dev/interfaces";
import type { CashierDetails, Store } from "@/interfaces";

const signal = (over: Partial<Signal>): Signal => ({
  key: "104|104",
  label: "104 Oakdale",
  totals: { trans: 4, lineCount: 5, qty: 5, amount: 400, avgTicket: 100 },
  usual: null,
  pct: null,
  grade: "ungraded",
  ...over,
});

describe("the store list's helpers", () => {
  it("shows a figure as compact dollars or a count", () => {
    expect(formatMeasure(1206, "amount")).toBe("$1.2K");
    expect(formatMeasure(394.4, "amount")).toBe("$394");
    expect(formatMeasure(41, "count")).toBe("41");
  });

  it("sorts on this week, the change or transactions", () => {
    const r = signal({ pct: 12 });
    expect(sortValueOf(r, "ty", "amount")).toBe(400);
    expect(sortValueOf(r, "ty", "count")).toBe(4);
    expect(sortValueOf(r, "pct", "amount")).toBe(12);
    expect(sortValueOf(r, "trans", "amount")).toBe(4);
  });

  it("keeps the rows the chip and the store filter allow", () => {
    const rows = [signal({ grade: "critical" }), signal({ key: "117|117", label: "117 Riverside", grade: "healthy" })];
    expect(visibleStores(rows, "critical", "").map((r) => r.label)).toEqual(["104 Oakdale"]);
    expect(visibleStores(rows, "all", "river").map((r) => r.label)).toEqual(["117 Riverside"]);
  });

  it("labels the week", () => {
    expect(weekLabelOf("2026-11-23", "2026-11-29")).toBe("11/23 – 11/29/2026");
  });

  it("uses the user's store names, and keeps two numbers on one id apart", () => {
    const assigned = [{ storeid: 500, store_name: "500 Main" }] as Store[];
    const rows = nameStores([signal({ key: "500|500", label: "x" }), signal({ key: "500|501", label: "x" })], assigned);
    expect(rows.map((r) => r.label)).toEqual(["500 Main", "501 Main"]);
  });

  it("finds each store's biggest exception type", () => {
    const d = (type: string, amount: number) => ({ storeid: 104, store_number: "104", sale_type: type, amount }) as CashierDetails;
    expect(leadTypeByStore([d("Voided", -20), d("Refunded", -90), d("Tender", -900)]).get("104|104")).toBe("Refunded");
  });
});
