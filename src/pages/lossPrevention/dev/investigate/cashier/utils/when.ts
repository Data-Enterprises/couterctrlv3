// Utils
import { boardRow, figure, figureHead, grid, gridRows, windowLabel, windowRows, windowStats } from "../../utils/board";
import { inWindowHours } from "../../utils/shares";
import { many, noun, pct, VERB } from "../../utils";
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
    boardRow("all", `Every ${noun(type, 1)}`, "the whole week", `${many(f.own.length, "receipt")}`, figure(f.size, metric), "navy", false),
    ...windows.map((w, i) => {
      const l = windowLabel(w);
      return boardRow(w.key, l.label, l.detail, `${many(w.events.length, "receipt")}`, figure(w.amount, metric), i < 2 ? "red" : "amber");
    }),
  ];

  const slides: Slide[] = [
    {
      key: "all",
      label: `Every ${noun(type, 1)}`,
      claim: `Every ${noun(type, 1)} of theirs this week`,
      sub: `${many(f.own.length, "receipt")}, ${figure(f.size, metric)}`,
      blocks: [grid(gridRows(f.own, f.around), false)],
    },
    ...windows.map((w) => {
      const l = windowLabel(w);
      const others = inWindowHours(f.others, w).filter((e) => e.lane === w.lane);
      return {
        key: w.key,
        label: l.label,
        claim: `${l.label}, ${l.detail.replace(" | ", " on ")}`,
        sub: "",
        blocks: [
          {
            kind: "pair" as const,
            boxes: [
              { title: name, tone: "mine" as const, stats: windowStats(w.events, f.around, metric, true) },
              { title: "Other cashiers, same lane and hours", tone: "theirs" as const, stats: windowStats(others, f.around, metric, false) },
            ],
          },
          {
            kind: "table" as const,
            title: "The receipts in the window",
            cols: "windowCashier" as const,
            head: ["Time", "Item", "Around it", figureHead(metric)],
            right: [3],
            rows: windowRows(w, f.around, metric, false),
          },
        ],
      };
    }),
  ];

  const lead = windows[0];
  return {
    claim: lead ? `${many(windows.length, "window")} ${windows.length === 1 ? "holds" : "hold"} ${pct(inWindows, f.own.length)} of their ${n}.` : `No stretch of their ${n} stands out; every receipt is in the grid.`,
    fig: lead ? figure(windowsSize, metric) : many(f.own.length, "receipt"),
    figSub: lead ? `${verb} in ${many(windows.length, "window")} | ${many(inWindows, "receipt")}` : "this week",
    figHot: !!lead,
    rowsTitle: "Windows to look at",
    rows,
    lower: [
      { key: "day", label: "By day", claim: "", sub: "", blocks: [ownBars(f, `Their ${n} each day`, "Day", days.labels, days.now, days.usual, (i) => days.now[i] > days.usual[i] * 1.5 && days.now[i] > 0, days.subs)] },
      { key: "tod", label: "Time of day", claim: "", sub: "", blocks: [ownBars(f, `Their ${n} by time of day`, "Time of day", bands.labels, bands.now, bands.usual, (i) => bands.now[i] > bands.usual[i] * 1.5 && bands.now[i] > 0)] },
    ],
    slides,
    defaultPick: lead?.key ?? "all",
  };
};
