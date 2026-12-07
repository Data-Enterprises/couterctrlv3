import { describe, expect, it } from "vitest";
import { evidenceCsv } from "@/pages/lossPrevention/dev/investigate/export/utils/evidence";
import type { Board, Evidence } from "@/pages/lossPrevention/dev/investigate/interfaces";

/* The evidence file says what the screen says: every step's finding, checks and slides, and nothing a click would have opened. */

const board = (blocks: Evidence[]): Board => ({
  verdict: "holds",
  claim: "027 rang more voids than 015.",
  fig: "+$2,692.06",
  figSub: "more than 015 this week",
  figHot: true,
  checks: [
    { q: "Just a busier store?", a: "No | 3.59% vs 1.15% of sales", state: "look" },
    { q: "Enough to go on?", a: "Yes | 222 voids, 12 cashiers", state: "clear" },
  ],
  rowsTitle: "How the gap splits",
  rows: [{ key: "more", label: "More voids", detail: "222 against 130", share: "62% of it", fig: "+$1,669.00", mark: "red", figHot: true }],
  lower: [],
  slides: [{ key: "s", label: "Does it move money?", claim: "$120.00 went out right after the voids", sub: "", blocks }],
  defaultPick: "more",
});
const csv = (blocks: Evidence[]) => evidenceCsv(["Store vs store | Voided", "027 vs 015"], [{ title: "Summary", board: board(blocks) }]);

describe("evidenceCsv", () => {
  it("opens on what it is about, gives the finding and the checks, and closes on the disclaimer", () => {
    const text = csv([]);
    expect(text.split("\n").slice(0, 2)).toEqual(["Store vs store | Voided", "027 vs 015"]);
    expect(text).toContain("SUMMARY\nIt holds. 027 rang more voids than 015.\n\"+$2,692.06 more than 015 this week\"");
    expect(text).toContain("Just a busier store?,No | 3.59% vs 1.15% of sales,Somewhere to look");
    expect(text).toContain('Enough to go on?,"Yes | 222 voids, 12 cashiers",Ruled out');
    expect(text).toContain('More voids,222 against 130,62% of it,"+$1,669.00"');
    expect(text).toContain("Summary | Does it move money?\n$120.00 went out right after the voids");
    expect(text.trimEnd().split("\n").at(-1)).toContain("never why or who is responsible");
  });

  it("writes a chart as its figures: both stores, and the usual as a number", () => {
    const text = csv([
      { kind: "bars", title: "Each week", firstHead: "Week", key: [{ label: "027", tone: "mine" }, { label: "015", tone: "theirs" }], rows: [{ label: "11/16", sub: "this week", a: 4200, b: 1500, aText: "$4,200.00", bText: "$1,500.00" }] },
      { kind: "bars", title: "Their voids each day", firstHead: "Day", key: [{ label: "Dana R.", tone: "mine" }, { label: "their usual", tone: "tick" }], rows: [{ label: "Fri", a: 90, aText: "$90.00", tick: 12.345 }] },
    ]);
    expect(text).toContain('Each week\nWeek,027,015\n11/16 (this week),"$4,200.00","$1,500.00"');
    expect(text).toContain("Their voids each day\nDay,Dana R.,their usual\nFri,$90.00,12.35");
  });

  it("writes tables, boxes and every receipt, and leaves out the links to other screens", () => {
    const text = csv([
      { kind: "table", title: "Two cashiers", cols: "cashiers", head: ["Cashier", "Voids", ""], right: [1], rows: [{ cells: [{ t: "Dana R.", b: true }, "61", { t: "Open investigation ›", tag: "grey" }] }] },
      { kind: "pair", boxes: [{ title: "027", tone: "mine", stats: [{ label: "Voids", value: "222" }] }, { title: "015", tone: "theirs", stats: [{ label: "Voids", value: "130" }] }] },
      { kind: "grid", showCashier: true, rows: [{ receipt: { saleId: "x", saleDate: "2026-11-20", number: "305113" }, when: "Fri 5:42 pm", day: "2026-11-20", hour: 17, lane: "3", cashier: "12", cashierName: "Dana R.", item: "2 items", around: { t: "refund soon after", tag: "red" }, amount: 742.9 }] },
      { kind: "links", title: "Open", links: [{ cashier: "12", name: "Dana R.", what: "61 voids" }] },
    ]);
    expect(text).toContain("Two cashiers\nCashier,Voids,\nDana R.,61,");
    expect(text).toContain(",Voids\n027,222\n015,130");
    expect(text).toContain("305113,2026-11-20,Fri 5:42 pm,3,Dana R.,2 items,refund soon after,742.9");
    expect(text).not.toContain("›");
    expect(text).not.toContain("Open");
  });
});
