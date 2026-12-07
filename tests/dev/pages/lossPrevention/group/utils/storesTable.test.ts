import { describe, expect, it } from "vitest";
import { storesTable } from "@/pages/lossPrevention/dev/group/utils";
import { gradeRows, shareRows } from "@/pages/lossPrevention/dev/utils/signals";
import type { TotalsRow } from "@/pages/lossPrevention/dev/interfaces";

/* The group view's file: every store, with a share only where there is a usual week to share out. */

const row = (key: string, amount: number): TotalsRow => ({
  key, label: `${key} Store`, totals: { trans: 2, lineCount: 2, qty: 2, amount, avgTicket: amount / 2 },
});

describe("storesTable", () => {
  it("lists every store, with blanks rather than zeros where a store has no usual week", () => {
    const graded = gradeRows([row("104", 750), row("117", 250), row("130", 90)], [row("104", 1000), row("117", 1000)], "amount", 5);
    const counted = graded.filter((r) => r.usual);
    const share = shareRows(counted.map((r) => ({ key: r.key, label: r.label, ty: r.totals.amount, usual: r.usual!.amount })));
    const t = storesTable(graded, share, "amount");
    expect(t.rows).toHaveLength(3);
    const cell = (store: string, col: string) => t.rows.find((r) => r[0] === `${store} Store`)![t.head.indexOf(col)];
    expect(cell("104", "Grade")).toBe("Critical");
    expect(cell("104", "Share of group %")).toBe(75);
    expect(cell("104", "Share change pts")).toBe(25);
    expect(cell("130", "Grade")).toBe("No usual week");
    expect(cell("130", "Usual amount")).toBe("");
    expect(cell("130", "Share of group %")).toBe("");
  });
});
