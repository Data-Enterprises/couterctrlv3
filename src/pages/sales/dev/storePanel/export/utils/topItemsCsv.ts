// Utils
import { rowsToCsv } from "../../../../../../utils/csvExport";
import {
  deptName,
  deptRollups,
  promoShare,
  type TopItemCompared,
} from "../../top200/utils/topItems";
import { cell, qtyCell } from "./cells";

/** The Top 200 list, biggest sales first. Cost is left blank with the margin
 *  where too few lines carried one to trust. */
export const topItemsCsv = (rows: TopItemCompared[]): string =>
  rowsToCsv(
    [
      "Rank",
      "Product Code",
      "Description",
      "Sub Dept",
      "Sales",
      "LW Sales",
      "vs LW %",
      "LY Sales",
      "vs LY %",
      "Units",
      "Pounds",
      "Cost",
      "Margin %",
      "Sold on Deal %",
    ],
    rows.map(({ ty, lw, ly, vsLW, vsLY }, i) => [
      i + 1,
      ty.product_code,
      ty.product_description,
      deptName(ty),
      cell(ty.total_sales),
      cell(lw?.total_sales),
      cell(vsLW),
      cell(ly?.total_sales),
      cell(vsLY),
      qtyCell(ty.qty),
      qtyCell(ty.weight),
      ty.margin === null ? "" : cell(ty.ext_cost),
      cell(ty.margin),
      cell(promoShare(ty) * 100, 1),
    ]),
  );

/** Where the top 200's sales came from, by sub dept. */
export const topShareCsv = (rows: TopItemCompared[]): string => {
  const depts = deptRollups(rows);
  const total = depts.reduce((t, d) => t + d.ty, 0);
  return rowsToCsv(
    [
      "Sub Dept",
      "Items",
      "Sales",
      "Share of Top 200 %",
      "LW Sales",
      "vs LW %",
      "LY Sales",
      "vs LY %",
      "Units",
      "Pounds",
      "Sold on Deal %",
    ],
    depts.map((d) => [
      d.name,
      d.items,
      cell(d.ty),
      cell(total > 0 ? (d.ty / total) * 100 : null, 1),
      cell(d.lw),
      cell(d.vsLW),
      cell(d.ly),
      cell(d.vsLY),
      qtyCell(d.tyUnits),
      qtyCell(d.tyWeight),
      cell(d.offRegular * 100, 1),
    ]),
  );
};
