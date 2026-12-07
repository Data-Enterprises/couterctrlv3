// Utils
import { eventsOf, shiftNoSales, trainingReceipts } from "./events";
import { shortName } from ".";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpPaidOut } from "../../../../../features/dev/devLossPreventionSlice";
import type { LpEvent, StoreSide } from "../interfaces";

/** Some lines' events of the type, as every figure counts them: no training receipts, and no No Sale that opens or closes a cashier's day. */
export const countedEvents = (lines: ExceptionLine[], type: string): LpEvent[] => {
  const shift = shiftNoSales(lines);
  return eventsOf(lines, type, trainingReceipts(lines)).filter((e) => !(shift.has(e.saleId) && e.lines.every((l) => l.sale_type === "No Sale")));
};

/**
 * One store's side of an investigation: its events of the type this week and the two before, training left out. No
 * Sales that open or close a cashier's day are counted apart, not in the figures.
 */
export const sideOf = (
  storeid: number,
  name: string,
  week: ExceptionLine[],
  usual: ExceptionLine[],
  paidOuts: LpPaidOut[],
  type: string,
): StoreSide => ({
  storeid,
  name,
  short: shortName(name),
  week: countedEvents(week, type),
  usual: countedEvents(usual, type),
  allWeek: week,
  paidOuts,
  training: trainingReceipts(week).size,
  shiftNoSales: shiftNoSales(week),
});

/** The window a cashier's history is read over: the five weeks before the usual two, so with them and this week it is eight. */
export const historyWindow = (usualStart: string): { start: string; end: string } => {
  const [y, m, d] = usualStart.split("-").map(Number);
  const iso = (dt: Date) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  return { start: iso(new Date(y, m - 1, d - 35)), end: iso(new Date(y, m - 1, d - 1)) };
};
