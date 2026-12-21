// Utils
import { rowsToCsv } from "../../../../../../utils/csvExport";
import { fileDateLabel } from "../../utils/files";
import { roundTo } from "./format";
import { evohTotals } from "./index";

// Interfaces
import type { EvohFileAbout, EvohFlag, EvohRow } from "../interfaces";

/** A row's flag in a file: blank for an item that is neither. */
const FLAG_TEXT: Record<EvohFlag, string> = {
  left: "",
  out: "",
  neg: "Negative",
  none: "No receiver",
};

const HEADINGS = [
  "Product Code",
  "Description",
  "Sub Dept",
  "Flag",
  "Unit",
  "Received",
  "Sold",
  "Count",
  "Sell-through %",
  "Cost",
  "Cost Source",
  "Avg Sold Price",
  "EVOH",
  "EVOH at Avg Sold Price",
];

/** A plain number a spreadsheet can add up; blank where there is none. */
const num = (n: number | null, places = 2) =>
  n === null ? "" : roundTo(n, places);

/** An amount as the grid has it: a weight always to three places. */
const counted = (n: number, weighed: boolean) => (weighed ? n.toFixed(3) : num(n, 1));

/** One item a line, as the grid lists them. The cost keeps four places, so the
 *  count times it still comes to the value beside it. */
const itemLine = (r: EvohRow) => [
  r.code,
  r.name,
  r.subDept,
  FLAG_TEXT[r.flag],
  r.weighed ? "lb" : "each",
  counted(r.received, r.weighed),
  counted(r.sold, r.weighed),
  counted(r.count, r.weighed),
  num(r.sellThru, 1),
  num(r.cost, 4),
  r.noCost ? "Avg sold price" : "Cost",
  num(r.price, 4),
  num(r.value),
  num(r.priceValue),
];

/**
 * A list of items as a file: what it is, the KPIs and averages of those items,
 * then the items. The figures are the ones the tab shows for the same list.
 */
export const evohCsv = (rows: EvohRow[], about: EvohFileAbout): string => {
  const t = evohTotals(rows);
  const a = t.averages;
  const figures: (string | number)[][] = [
    ["Items Sold", fileDateLabel(about.week.from, about.week.to)],
    ["Received and Sold", fileDateLabel(about.days.from, about.days.to)],
    ["Showing", about.scope],
    ["Items", t.items],
    ["Est. Value on Hand", num(t.value)],
    ["At Avg Sold Price", num(t.priceValue)],
    ["Received", num(t.received)],
    ["Sold", num(t.sold)],
    ["Negative on Hand", num(t.negative.value)],
    ["Sell-through %", num(t.sellThru, 1)],
    ["Negative Items", t.negative.items],
    ["No Receiver Items", t.noReceiver.items],
    ["No Receiver on Hand", num(t.noReceiver.value)],
    ["Avg Cost per Unit", num(a.cost.unit)],
    ["Avg Cost per lb", num(a.cost.pound)],
    ["Avg Sold Price per Unit", num(a.price.unit)],
    ["Avg Sold Price per lb", num(a.price.pound)],
    ["Avg Inventory per Item (units)", num(a.inventory.unit, 1)],
    ["Avg Inventory per Item (lb)", a.inventory.pound === null ? "" : counted(a.inventory.pound, true)],
    ["Avg EVOH per Item", num(a.value)],
  ];
  return [
    rowsToCsv(["Store", about.store], figures),
    rowsToCsv(HEADINGS, rows.map(itemLine)),
  ].join("\n\n");
};
