// Utils
import { calculateCogs, hasNoUsableCost } from "../../../../utils/cogs";
import { pricedUnits } from "../../../../utils/pricedUnits";
import { normalizeProductCode } from "../../../../utils/productCode";

// Interfaces
import type { SubDeptMargin } from "../../../../interfaces";
import type { CompRow, CompStore } from "../../../../interfaces/itemComps";

/** A shop's key: one storeid can be two shops. */
export const storeKey = (storeid: number, storeNumber: string) =>
  `${storeid}|${storeNumber}`;

/**
 * A cost this many times an item's own price is a case's, recorded with no case size.
 * A deal can't reach it: the regular price is the one it is held to.
 */
export const CASE_COST = 2;

const cents = (v: number) => Math.round(v * 100) / 100;

/** The pounds a weighed item sold or came back, else its count. The shared helpers read a return's weight as nothing. */
const unitsAndCogs = (r: SubDeptMargin) => {
  const cogs = (qty: number, weight: number) =>
    calculateCogs(r.net_cost ?? 0, r.cost ?? 0, r.case_size ?? 0, qty, weight);
  const weight = r.weight ?? 0;
  return weight < 0
    ? { units: weight, cogs: -cogs(1, -weight) }
    : {
        units: pricedUnits(r.qty ?? 0, weight),
        cogs: cogs(r.qty ?? 0, weight),
      };
};

/**
 * Takes a day's discounts off what they were given on. A digital coupon rings as a line
 * of its own ("DC Pepsi"): the item's UPC, a negative amount and no units.
 */
const lessDiscounts = (day: CompRow[]): CompRow[] => {
  const sold = day.filter((r) => r.units > 0 && r.sales > 0);
  if (!sold.length) return day;
  const total = sold.reduce((t, r) => t + r.sales, 0);
  const off = day.reduce((t, r) => (r.units ? t : t + r.sales), 0);
  return day
    .filter((r) => r.units)
    .map((r) => {
      if (!off || !sold.includes(r)) return r;
      const sales = r.sales + off * (r.sales / total);
      return { ...r, sales, costed: r.costed ? sales : 0 };
    });
};

/** A row's sub department, by name: a number can mean something else at the next store. */
const subOf = (r: SubDeptMargin) =>
  String(r.sub_department_description ?? "").trim() ||
  (r.sub_department ? `Sub dept ${r.sub_department}` : "No sub department");

/**
 * A week of item sales, with its days added together: the answer has a row a day,
 * about 6 MB a week for 50 stores, and nothing here reads a single day.
 *
 * `net_sales` is before tax. The server's `total_sales` holds tax and its `margin`
 * costs one unit against them all, so neither is used.
 */
export const compactRows = (raw: SubDeptMargin[]) => {
  const days = new Map<string, CompRow[]>();
  const rows = new Map<string, CompRow>();
  const stores: Record<string, CompStore> = {};
  const names: Record<string, string> = {};
  const subs: Record<string, Record<string, number>> = {};

  for (const r of raw) {
    const code = normalizeProductCode(r.product_code);
    if (!code) continue;
    const store = storeKey(r.storeid, r.store_number);
    stores[store] ??= {
      storeid: r.storeid,
      number: r.store_number,
      name: r.store_name,
    };
    const { units, cogs } = unitsAndCogs(r);
    // A discount's line carries the discount's name.
    if (units && !names[code] && r.product_description)
      names[code] = r.product_description;

    const sales = r.net_sales ?? 0;
    if (units) {
      const sold = (subs[code] ??= {});
      const sub = subOf(r);
      sold[sub] = (sold[sub] ?? 0) + sales;
    }
    const posted = cents(r.price ?? 0);
    const each = units ? sales / units : 0;
    const paid = cents((r.weight ?? 0) < 0 ? each : (r.avg_unit_price ?? each));
    const costless =
      hasNoUsableCost({ net_cost: r.net_cost ?? 0, cost: r.cost ?? 0 }) ||
      (units !== 0 && cogs / units > CASE_COST * Math.max(posted, paid));
    const add = {
      code,
      store,
      priceType: (r.price_type ?? "").trim(),
      posted,
      paid,
      vendorId: String(r.vendor_id ?? "").trim(),
      vendorName: (r.vendor_name ?? "").trim(),
      units,
      sales,
      costed: costless ? 0 : sales,
      cogs: costless ? 0 : cogs,
    };
    const day = `${code}|${store}|${r.sale_date}`;
    const held = days.get(day);
    if (held) held.push(add);
    else days.set(day, [add]);
  }

  for (const r of [...days.values()].flatMap(lessDiscounts)) {
    // Days with a cost stay apart from days without, so a cost a unit is over the units that have one.
    const key = [
      r.code,
      r.store,
      r.priceType,
      r.posted,
      r.paid,
      r.vendorId,
      r.vendorName,
      r.costed !== 0,
    ].join("\t");
    const held = rows.get(key);
    if (!held) rows.set(key, { ...r });
    else {
      held.units += r.units;
      held.sales += r.sales;
      held.costed += r.costed;
      held.cogs += r.cogs;
    }
  }
  return { rows: [...rows.values()], stores, names, subs };
};
