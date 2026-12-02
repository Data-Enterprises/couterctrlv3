// Utils
import { boardRow, figure, grid, gridRows, windowLabel, windowRows } from "../../utils/board";
import { sumOf } from "../../utils/events";
import { inWindowHours } from "../../utils/shares";
import { count, noun, pct, VERB } from "../../utils";
import { ownBands, ownBars, ownDays } from "./summary";

// Interfaces
import type { Board, Slide } from "../../interfaces";
import type { CashierFacts } from "./facts";

/**
 * Cashier When: the windows worth watching, each set against the store's other cashiers in the same window with the
 * receipts in it, and every one of their lines in a grid to filter.
 */
export const cashierWhen = (f: CashierFacts): Board => {
  const { metric, type, name, windows } = f;
  const n = noun(type);
  const verb = VERB[type] ?? "rung";
  const inWindows = windows.reduce((s, w) => s + w.events.length, 0);
  const windowsSize = windows.reduce((s, w) => s + w.amount, 0);
  const days = ownDays(f);
  const bands = ownBands(f);

  const rows = [
    boardRow("all", `Every ${noun(type, 1)}`, "the whole week", `${count(f.own.length)} receipts`, figure(f.size, metric), "navy", false),
    ...windows.map((w, i) => {
      const l = windowLabel(w);
      return boardRow(w.key, l.label, l.detail, `${count(w.events.length)} receipts`, figure(w.amount, metric), i < 2 ? "red" : "amber");
    }),
  ];

  const slides: Slide[] = [
    {
      key: "all",
      label: `Every ${noun(type, 1)}`,
      claim: `Every ${noun(type, 1)} of theirs this week`,
      sub: `${count(f.own.length)} receipts, ${figure(f.size, metric)}. Filter it to a lane, an hour or an item.`,
      blocks: [grid(gridRows(f.own, f.around), false, "A receipt opens in the slide-over.")],
    },
    ...windows.map((w) => {
      const l = windowLabel(w);
      const others = inWindowHours(f.others, w).filter((e) => e.lane === w.lane);
      const after = (ids: string[], key: "refund" | "noSale") =>
        ids.filter((id) => {
          const a = f.around.get(id);
          return key === "refund" ? !!a && (!!a.refundSame || !!a.refundSoon || !!a.paidOut) : !!a?.noSaleNear;
        }).length;
      const mineIds = w.events.map((e) => e.saleId);
      const theirIds = others.map((e) => e.saleId);
      return {
        key: w.key,
        label: l.label,
        claim: `${l.label}, ${l.detail.replace(" | ", " on ")}`,
        sub: "Set against the store’s other cashiers on the same lane in the same hours.",
        blocks: [
          {
            kind: "pair" as const,
            boxes: [
              {
                title: name,
                tone: "mine" as const,
                stats: [
                  { label: "Receipts", value: count(w.events.length), hot: true },
                  { label: metric === "qty" ? "Count" : "Rung", value: figure(w.amount, metric), hot: true },
                  { label: "Money after", value: count(after(mineIds, "refund")), hot: after(mineIds, "refund") > 0 },
                  { label: "No Sale beside", value: count(after(mineIds, "noSale")), hot: after(mineIds, "noSale") > 0 },
                ],
              },
              {
                title: "Other cashiers, same lane and hours",
                tone: "theirs" as const,
                stats: [
                  { label: "Receipts", value: count(others.length) },
                  { label: metric === "qty" ? "Count" : "Rung", value: figure(sumOf(others, metric), metric) },
                  { label: "Money after", value: count(after(theirIds, "refund")) },
                  { label: "No Sale beside", value: count(after(theirIds, "noSale")) },
                ],
              },
            ],
          },
          {
            kind: "table" as const,
            title: "Their receipts in the window",
            boxed: true,
            cols: "windowCashier" as const,
            head: ["Time", "Item", "Around it", metric === "qty" ? "Count" : "Rung"],
            right: [3],
            rows: windowRows(w, f.around, metric, false),
            note: "A receipt opens in the slide-over.",
          },
        ],
      };
    }),
  ];

  const lead = windows[0];
  return {
    claim: lead ? `Most of their ${n} fall in ${count(windows.length)} ${windows.length === 1 ? "window" : "windows"}.` : `No stretch of their ${n} stands out.`,
    fig: lead ? pct(inWindows, f.own.length) : `${count(f.own.length)}`,
    figSub: lead ? `of their ${n} in ${count(windows.length)} windows | ${figure(windowsSize, metric)} ${verb}` : `${n} this week`,
    figHot: !!lead,
    rowsTitle: "Windows to watch",
    rows,
    lower: [
      { key: "day", label: "By day", claim: "", sub: "", blocks: [ownBars(f, `Their ${n} each day`, "Day", days.labels, days.now, days.usual, (i) => days.now[i] > days.usual[i] * 1.5 && days.now[i] > 0, days.subs)] },
      { key: "tod", label: "Time of day", claim: "", sub: "", blocks: [ownBars(f, `Their ${n} by time of day`, "Time of day", bands.labels, bands.now, bands.usual, (i) => bands.now[i] > bands.usual[i] * 1.5 && bands.now[i] > 0)] },
    ],
    slides,
    defaultPick: lead?.key ?? "all",
  };
};
