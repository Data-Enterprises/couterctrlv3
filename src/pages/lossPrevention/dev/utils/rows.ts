// Utils
import {
  cashierKeyOf,
  cashierLabelOf,
  clockOfLine,
  dayOfLine,
  laneKeyOf,
  laneLabel,
  saleNumberOf,
} from "../../../../utils/exceptionLines";
import { weekdayOf } from "./days";
import { groupByItem, groupByType, groupLines } from "./lines";
import { USUAL_WEEKS } from "./signals";

// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";
import type { LpTxFilters } from "../../../../features/dev/devLossPreventionSlice";
import type { ItemRow, TxFlag, TxRow } from "../interfaces";

/** Each flag's name, in the order a transaction shows the first it has. */
export const FLAG_LABEL: Record<TxFlag, string> = {
  big: "Big for this store",
  offHours: "Outside usual hours",
  sameItem: "Same item again",
};

/** The flags in the order they take precedence. */
export const FLAG_ORDER: TxFlag[] = ["big", "offHours", "sameItem"];

/** This week's exception transactions, one row each, flagged ones first and the biggest first within that. */
export const txRowsOf = (week: ExceptionLine[], flags: Map<string, TxFlag[]>): TxRow[] =>
  groupLines(week, (l) => l.sale_id, (_l, k) => k)
    .map((g) => {
      const first = g.rows[0];
      const own = flags.get(g.key) ?? [];
      return {
        saleId: g.key,
        number: saleNumberOf(g.key),
        saleDate: dayOfLine(first),
        when: `${weekdayOf(dayOfLine(first)).slice(0, 3)} ${clockOfLine(first)}`.trim(),
        laneKey: laneKeyOf(first),
        lane: laneLabel(laneKeyOf(first)),
        cashierKey: cashierKeyOf(first),
        cashier: cashierLabelOf(first),
        type: groupByType(g.rows)[0]?.key ?? first.sale_type,
        qty: g.totals.qty,
        total: g.totals.amount,
        flag: FLAG_ORDER.find((f) => own.includes(f)) ?? null,
      };
    })
    .sort((a, b) => Number(!!b.flag) - Number(!!a.flag) || b.total - a.total);

/** The rows the Transactions filters leave on screen. */
export const filterTxRows = (rows: TxRow[], f: LpTxFilters): TxRow[] =>
  rows.filter(
    (r) =>
      (f.type === "all" || r.type === f.type) &&
      (!f.cashier || r.cashierKey === f.cashier) &&
      (!f.lane || r.laneKey === f.lane) &&
      (!f.flaggedOnly || !!r.flag),
  );

/** The items on the exception lines, biggest dollars first, with their quantity in a usual week. */
export const itemRows = (week: ExceptionLine[], usual: ExceptionLine[]): ItemRow[] => {
  const was = new Map(groupByItem(usual).map((g) => [g.key, g.totals.qty / USUAL_WEEKS]));
  return groupByItem(week).map((g) => ({
    key: g.key,
    label: g.label,
    upc: g.rows[0].product_code?.trim() ?? "",
    type: groupByType(g.rows)[0]?.key ?? "",
    qty: g.totals.qty,
    usualQty: was.get(g.key) ?? 0,
    total: g.totals.amount,
    isNew: !was.has(g.key),
  }));
};
