// Utils
import { aroundText, sizeOf, sumOf } from "./events";
import { count, dayText, hoursText, money, noun } from ".";

// Interfaces
import type { Around, BarRow, BoardRow, Cell, Evidence, GridRow, LpEvent, LpWindow, RowMark, TableRow } from "../interfaces";

/** A finding card row. A grey row stands out for nothing, so its figure is never red. */
export const boardRow = (key: string, label: string, detail: string, share: string, fig: string, mark: RowMark = "red", figHot = true): BoardRow => ({
  key,
  label,
  detail,
  share,
  fig,
  mark,
  figHot: figHot && mark !== "grey",
});

/** A figure in the type's measure: dollars, or a count. */
export const figure = (n: number, metric: "amount" | "qty"): string => (metric === "qty" ? count(n) : money(n));

/** A difference with its sign: "+$2,692.06", "−3". */
export const signed = (n: number, metric: "amount" | "qty"): string => `${n > 0 ? "+" : n < 0 ? "−" : ""}${figure(Math.abs(n), metric)}`;

/** A paired bar row from two shares in percent. */
export const shareRow = (label: string, a: number, b: number, hot = false, sub?: string): BarRow => ({
  label,
  sub,
  a,
  b,
  aText: `${Math.round(a)}%`,
  bText: `${Math.round(b)}%`,
  hot,
});

/** A paired bar row from two figures in the type's measure. */
export const figureRow = (label: string, a: number, b: number | undefined, metric: "amount" | "qty", hot = false, sub?: string): BarRow => ({
  label,
  sub,
  a,
  b,
  aText: figure(a, metric),
  bText: b === undefined ? undefined : figure(b, metric),
  hot,
});

/** The items on an event as one short line: the one item, or "3 items". */
export const itemsText = (e: LpEvent): string => (e.items.length === 1 ? e.items[0].label : `${e.items.length} items`);

/** A receipt reference for the rail. */
export const receiptOf = (e: LpEvent) => ({ saleId: e.saleId, saleDate: e.day, number: String(e.saleNo) });

/** The receipts grid's rows. */
export const gridRows = (events: LpEvent[], around: Map<string, Around>): GridRow[] =>
  events.map((e) => ({
    receipt: receiptOf(e),
    when: `${dayText(e.day).split(" ")[0]} ${e.clock || "—"}`,
    day: e.day,
    hour: e.hour,
    lane: e.lane,
    cashier: e.cashier,
    cashierName: e.cashierName,
    item: itemsText(e),
    around: aroundText(around.get(e.saleId)),
    amount: e.amount,
  }));

/** A window's receipts as table rows: time, (cashier,) item, what came around it, the figure. */
export const windowRows = (w: LpWindow, around: Map<string, Around>, metric: "amount" | "qty", withCashier: boolean): TableRow[] =>
  w.events.map((e) => {
    const a = aroundText(around.get(e.saleId));
    const cells: Cell[] = [e.clock || "—"];
    if (withCashier) cells.push(e.lane, e.cashierName);
    cells.push(itemsText(e), a ? { t: a.t, tag: a.tag } : "—", { t: figure(sizeOf(e, metric), metric), b: true });
    return { cells, receipt: receiptOf(e) };
  });

/** A window's row label and detail: "Fri 11/20", "6 pm – 10 pm | lane 3". */
export const windowLabel = (w: { day: string; lane: string; from: number; to: number }) => ({
  label: dayText(w.day),
  detail: `${hoursText(w.from, w.to)} | lane ${w.lane}`,
});

/** A figure column's heading. */
export const figureHead = (metric: "amount" | "qty"): string => (metric === "qty" ? "Count" : "Rung");

/** A window's four figures for its box, red on the side being investigated. */
export const windowStats = (events: LpEvent[], around: Map<string, Around>, metric: "amount" | "qty", mine: boolean) => {
  const of = events.map((e) => around.get(e.saleId));
  const after = of.filter((a) => !!a && (!!a.refundSame || !!a.refundSoon || !!a.paidOut)).length;
  const beside = of.filter((a) => !!a?.noSaleNear).length;
  return [
    { label: "Receipts", value: count(events.length), hot: mine },
    { label: figureHead(metric), value: figure(sumOf(events, metric), metric), hot: mine },
    { label: "Money after", value: count(after), hot: mine && after > 0 },
    { label: "No Sale beside", value: count(beside), hot: mine && beside > 0 },
  ];
};

/** A total line for a table. */
export const totalRow = (...cells: string[]): TableRow => ({ cells, total: true });

/** A note on how many events a slide stands on, for the foot of a chart. */
export const fromEvents = (n: number, type: string): string => `From ${count(n)} ${noun(type, n)}.`;

/** The grid as evidence. */
export const grid = (rows: GridRow[], showCashier: boolean, note?: string): Evidence => ({ kind: "grid", rows, showCashier, note });
