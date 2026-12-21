// Utils
import { rowsToCsv } from "../../../../../../utils/csvExport";
import { totalsFrom, type Periods } from "../../../utils/deptReport";
import { applyStoreNumberToName } from "../../../utils/ledgerUtils";
import { formatHourRange, sideBySideRows } from "../../hourly/utils";
import { compareTopItems } from "../../top200/storeCompare/utils/topItemsCompare";
import { amountOf, amountUnit } from "../../top200/utils/topItems";
import { cell, qtyCell } from "./cells";

// Interfaces
import type { TopItemRow } from "../../../../../../api/topItems";
import type { HourlySale } from "../../../../../../interfaces";
import type { ComparisonRow } from "../../../utils/storeComparison";
import type { OtherStore, Weeks } from "../../interfaces";

/** The two stores' names, as their columns are headed. */
interface StorePair {
  mine: string;
  theirs: string;
}

/**
 * The Compare list: every store in the search, the open one first, then the
 * ones it is furthest behind. A gap is the open store less the other, and is
 * blank where either has nothing for that period.
 */
export const storesCsv = (
  rows: ComparisonRow[],
  open: OtherStore,
  byQty: boolean,
): string => {
  const isOpen = (r: ComparisonRow) =>
    r.storeid === open.storeid && r.storeNumber === open.storeNumber;
  const mine = rows.find(isOpen);
  if (!mine) throw new Error("This store is not in the current search");
  const others = rows
    .filter((r) => !isOpen(r))
    .sort((a, b) => b.ty - a.ty);
  const what = byQty ? "Units" : "Net Sales";
  const figure = (n: number) => (byQty ? qtyCell(n) : cell(n));
  return rowsToCsv(
    ["Store", what, `LW ${what}`, `LY ${what}`, "Gap", "LW Gap", "LY Gap"],
    [mine, ...others].map((r) => [
      applyStoreNumberToName(r.storeName, r.storeNumber, r.storeNumbersForId),
      figure(r.ty),
      r.hasLW ? figure(r.lw) : "",
      r.hasLY ? figure(r.ly) : "",
      ...(r === mine
        ? ["", "", ""]
        : [
            figure(mine.ty - r.ty),
            r.hasLW && mine.hasLW ? figure(mine.lw - r.lw) : "",
            r.hasLY && mine.hasLY ? figure(mine.ly - r.ly) : "",
          ]),
    ]),
  );
};

/** Two stores' sub depts on one line each, the open store furthest behind
 *  first. One store's own sub dept has no gap. */
export const subDeptsVsCsv = (p: Periods, { mine, theirs }: StorePair): string =>
  rowsToCsv(
    [
      "Sub Dept",
      `${mine} Net Sales`,
      `${theirs} Net Sales`,
      "Gap",
      "LW Gap",
      "LY Gap",
      `${mine} Amount`,
      `${theirs} Amount`,
      "Amount In",
      "Carried By",
    ],
    totalsFrom(p)
      .sort(
        (a, b) =>
          Number(b.matched) - Number(a.matched) ||
          a.mine - a.theirs - (b.mine - b.theirs),
      )
      .map((d) => [
        d.name,
        d.mineId === null ? "" : cell(d.mine),
        d.theirsId === null ? "" : cell(d.theirs),
        d.matched ? cell(d.mine - d.theirs) : "",
        d.matched ? cell(d.lwGap) : "",
        d.matched ? cell(d.lyGap) : "",
        d.mineId === null ? "" : qtyCell(d.mineUnits),
        d.theirsId === null ? "" : qtyCell(d.theirsUnits),
        d.weighed ? "lb" : "units",
        d.matched ? "Both" : d.mineId === null ? theirs : mine,
      ]),
  );

/** Two stores' hours on one line each. */
export const hoursVsCsv = (
  mineRows: Weeks<HourlySale>,
  theirRows: Weeks<HourlySale>,
  { mine, theirs }: StorePair,
): string =>
  rowsToCsv(
    [
      "Hour",
      `${mine} Net Sales`,
      `${theirs} Net Sales`,
      "Gap",
      `${mine} LW Net Sales`,
      `${theirs} LW Net Sales`,
      `${mine} Transactions`,
      `${theirs} Transactions`,
    ],
    sideBySideRows(mineRows, theirRows, "sales").map((h) => [
      formatHourRange(h.hour),
      cell(h.mine),
      cell(h.theirs),
      cell(h.mine - h.theirs),
      cell(h.mineUsual),
      cell(h.theirsUsual),
      h.mineTrans,
      h.theirsTrans,
    ]),
  );

/** Two stores' top 200 joined, biggest combined sales first. An item in one
 *  list only is blank on the other side: it is outside that store's top 200,
 *  which is not the same as not sold there. */
export const topItemsVsCsv = (
  mineRows: TopItemRow[],
  theirRows: TopItemRow[],
  { mine, theirs }: StorePair,
): string => {
  const side = (r: TopItemRow | null) =>
    r ? [qtyCell(amountOf(r)), amountUnit(r)] : ["", ""];
  return rowsToCsv(
    [
      "Product Code",
      "Description",
      "Sub Dept",
      `${mine} Sales`,
      `${theirs} Sales`,
      "Gap",
      `${mine} Share of Top 200 %`,
      `${theirs} Share of Top 200 %`,
      `${mine} Amount`,
      `${mine} Amount In`,
      `${theirs} Amount`,
      `${theirs} Amount In`,
      "In Top 200 Of",
    ],
    compareTopItems(mineRows, theirRows)
      .sort((a, b) => b.pair - a.pair)
      .map((r) => [
        r.code,
        r.description,
        r.dept,
        r.mine ? cell(r.mineSales) : "",
        r.theirs ? cell(r.theirsSales) : "",
        r.only === null ? cell(r.mineSales - r.theirsSales) : "",
        cell(r.mineShare),
        cell(r.theirsShare),
        ...side(r.mine),
        ...side(r.theirs),
        r.only === null ? "Both" : r.only === "mine" ? mine : theirs,
      ]),
  );
};
