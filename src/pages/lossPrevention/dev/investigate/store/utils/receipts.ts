// Utils
import { boardRow, figure, grid, gridRows, windowLabel, windowRows } from "../../utils/board";
import { aroundRates, sumOf } from "../../utils/events";
import { inWindowHours } from "../../utils/shares";
import { count, noun, pct, VERB } from "../../utils";

// Interfaces
import type { Board, Slide } from "../../interfaces";
import type { StoreFacts } from "./facts";

/**
 * Store Receipts: the windows worth pulling on tape first, every line of the type in a grid to filter, and what came
 * with the events at both stores, per 100 events so the bigger store is not read as worse for being bigger.
 */
export const storeReceipts = (f: StoreFacts): Board => {
  const { A, B, metric, type, windows } = f;
  const n = noun(type);
  const verb = VERB[type] ?? "rung";
  const inWindows = windows.reduce((s, w) => s + w.events.length, 0);
  const windowsSize = windows.reduce((s, w) => s + w.amount, 0);
  const ra = aroundRates(A.week, f.aroundA);
  const rb = aroundRates(B.week, f.aroundB);
  const rate = (label: string, a: number, b: number) => ({ label, a, b, aText: a.toFixed(1), bText: b.toFixed(1), hot: a > b * 1.5 && a - b >= 0.5 });

  const rows = [
    boardRow("all", `Every ${noun(type, 1)}`, "the whole week", `${count(f.nA)} receipts`, figure(f.sizeA, metric), "navy", false),
    ...windows.map((w, i) => {
      const l = windowLabel(w);
      return boardRow(w.key, l.label, l.detail, `${count(w.events.length)} receipts`, figure(w.amount, metric), i < 2 ? "red" : "amber");
    }),
  ];

  const slides: Slide[] = [
    {
      key: "all",
      label: `Every ${noun(type, 1)}`,
      claim: `Every ${noun(type, 1)} this week`,
      sub: `${count(f.nA)} receipts, ${figure(f.sizeA, metric)}. Filter it to a cashier, a lane, an hour or an item.`,
      blocks: [grid(gridRows(A.week, f.aroundA), true, "A receipt opens in the slide-over.")],
    },
    ...windows.map((w) => {
      const l = windowLabel(w);
      const theirs = inWindowHours(B.week, w);
      const near = (ids: string[]) => ids.filter((id) => f.aroundA.get(id)?.noSaleNear).length;
      return {
        key: w.key,
        label: l.label,
        claim: `${l.label}, ${l.detail.replace(" | ", " on ")}`,
        sub: `${count(w.events.length)} receipts and ${figure(w.amount, metric)} ${verb}.`,
        blocks: [
          {
            kind: "pair" as const,
            boxes: [
              {
                title: A.name,
                tone: "mine" as const,
                stats: [
                  { label: "Receipts", value: count(w.events.length), hot: true },
                  { label: metric === "qty" ? "Count" : "Rung", value: figure(w.amount, metric), hot: true },
                  { label: "Beside a No Sale", value: count(near(w.events.map((e) => e.saleId))) },
                ],
              },
              {
                title: `${B.short}, same day and hours`,
                tone: "theirs" as const,
                stats: [
                  { label: "Receipts", value: count(theirs.length) },
                  { label: metric === "qty" ? "Count" : "Rung", value: figure(sumOf(theirs, metric), metric) },
                  { label: "Beside a No Sale", value: count(theirs.filter((e) => f.aroundB.get(e.saleId)?.noSaleNear).length) },
                ],
              },
            ],
          },
          {
            kind: "table" as const,
            title: "The receipts in the window",
            boxed: true,
            cols: "windowStore" as const,
            head: ["Time", "Lane", "Cashier", "Item", "Around it", metric === "qty" ? "Count" : "Rung"],
            right: [5],
            rows: windowRows(w, f.aroundA, metric, true),
            note: "A receipt opens in the slide-over.",
          },
        ],
      };
    }),
  ];

  return {
    claim: windows.length
      ? `${count(windows.length)} ${windows.length === 1 ? "window holds" : "windows hold"} the receipts worth reviewing first.`
      : `No stretch of ${n} stands out; every receipt is in the grid.`,
    fig: windows.length ? figure(windowsSize, metric) : `${count(f.nA)} receipts`,
    figSub: windows.length ? `${verb} in ${count(windows.length)} windows | ${count(inWindows)} receipts | ${pct(inWindows, f.nA)} of the week’s ${n}` : "this week",
    figHot: windows.length > 0,
    rowsTitle: "Windows to look at",
    rows,
    lower: [
      {
        key: "around",
        label: `Around the ${n}`,
        claim: "",
        sub: "",
        blocks: [
          {
            kind: "bars",
            title: `Per 100 ${n}`,
            key: [
              { label: A.short, tone: "mine" },
              { label: B.short, tone: "theirs" },
            ],
            firstHead: "What came with them",
            rows: [rate("Refund followed", ra.refund, rb.refund), rate("No Sale beside it", ra.noSale, rb.noSale), rate("Same item again", ra.sameItem, rb.sameItem), rate("Paid out soon after", ra.paidOut, rb.paidOut)],
            note: "On their own each is ordinary; more of them together is what makes a window worth a look.",
          },
        ],
      },
    ],
    slides,
    defaultPick: windows[0]?.key ?? "all",
  };
};
