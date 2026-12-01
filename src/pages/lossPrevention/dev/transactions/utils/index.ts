// Utils
import {
  cashierKeyOf,
  cashierLabelOf,
  clockOfLine,
  dayOfLine,
  isExceptionLine,
  laneKeyOf,
  laneLabel,
  saleNumberOf,
} from "../../../../../utils/exceptionLines";
import { weekdayOf } from "../../utils/days";
import { groupByType, groupLines } from "../../utils/lines";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpTxFilters } from "../../../../../features/dev/devLossPreventionSlice";
import type { TransactionListItem } from "../../../../../interfaces";
import type { TxFlag } from "../../interfaces";
import type { TxRow } from "../interfaces";

/** Each flag's name, in the order a transaction shows the first it has. */
export const FLAG_LABEL: Record<TxFlag, string> = {
  big: "Big for this store",
  offHours: "Outside usual hours",
  sameItem: "Same item again",
};

/** The flags in the order they take precedence. */
export const FLAG_ORDER: TxFlag[] = ["big", "offHours", "sameItem"];

/** A Transactions filter chip, on or off. */
export const txChipClass = (on: boolean) =>
  `text-[11px] font-semibold px-2 py-0.5 rounded-full border ${on ? "bg-brand_navy text-custom-white border-brand_navy" : "bg-custom-white text-content border-line_field"}`;

/** The Transactions toolbar's cashier and lane menus. */
export const TX_SELECT = "cc-field-sm text-[11px] max-w-[140px]";

/** The receipt rail's square icon buttons. */
export const RAIL_ICON_BUTTON = "cc-btn-outline w-7 h-7 flex items-center justify-center p-0";

/** The list's columns: flag, trans ID, when, lane, cashier, type, total. */
export const TX_COLS = "140px 80px 120px 110px minmax(0,1fr) 90px 84px";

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

/** A receipt's line is one of the exceptions when it isn't a sale, a tender or a note. */
export const isExceptionReceiptLine = (l: Pick<TransactionListItem, "sale_type">) =>
  isExceptionLine(l) && l.sale_type !== "Sale";

/** A receipt's totals: the items' net, the tax, the total, and the exception lines' dollars. */
export const receiptTotals = (lines: TransactionListItem[]) => {
  const items = lines.filter((l) => l.sale_type !== "Tender" && l.sale_type !== "Description");
  const subtotal = items.reduce((s, l) => s + (l.net_sales ?? 0), 0);
  const tax = items.reduce((s, l) => s + (l.total_rounded_tax ?? 0), 0);
  const exceptions = items.filter(isExceptionReceiptLine);
  return {
    subtotal,
    tax,
    total: subtotal + tax,
    tenders: lines.filter((l) => l.sale_type === "Tender"),
    itemCount: items.length,
    exceptionCount: exceptions.length,
    exceptionAmount: Math.abs(exceptions.reduce((s, l) => s + (l.net_sales ?? 0), 0)),
  };
};
