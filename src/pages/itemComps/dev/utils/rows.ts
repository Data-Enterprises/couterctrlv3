// Utils
import { calculateCogs, hasNoUsableCost } from "../../../../utils/cogs";
import { pricedUnits } from "../../../../utils/pricedUnits";
import { normalizeProductCode } from "../../../../utils/productCode";

// Interfaces
import type { SubDeptMargin } from "../../../../interfaces";
import type { CompRow, CompStore } from "../../../../interfaces/itemComps";

/** A shop's key: one storeid can be two shops. */
export const storeKey = (storeid: number, storeNumber: string) => `${storeid}|${storeNumber}`;

/**
 * A cost this many times an item's own price is a case's, recorded with no case size.
 * A deal can't reach it: the regular price is the one it is held to.
 */
const CASE_COST = 2;

const cents = (v: number) => Math.round(v * 100) / 100;

/**
 * A week of item sales, with its days added together: the answer has a row a day,
 * about 6 MB a week for 50 stores, and nothing here reads a single day.
 *
 * `net_sales` is before tax. The server's `total_sales` holds tax and its `margin`
 * costs one unit against them all, so neither is used.
 */
export const compactRows = (raw: SubDeptMargin[]) => {
  const rows = new Map<string, CompRow>();
  const stores: Record<string, CompStore> = {};
  const names: Record<string, string> = {};

  for (const r of raw) {
    const code = normalizeProductCode(r.product_code);
    if (!code) continue;
    const store = storeKey(r.storeid, r.store_number);
    stores[store] ??= { storeid: r.storeid, number: r.store_number, name: r.store_name };
    if (!names[code] && r.product_description) names[code] = r.product_description;

    const sales = r.net_sales ?? 0;
    const units = pricedUnits(r.qty ?? 0, r.weight);
    const cost = { net_cost: r.net_cost ?? 0, cost: r.cost ?? 0 };
    const posted = cents(r.price ?? 0);
    const paid = cents(r.avg_unit_price ?? (units ? sales / units : 0));
    const cogs = calculateCogs(cost.net_cost, cost.cost, r.case_size ?? 0, r.qty ?? 0, r.weight ?? 0);
    const costless = hasNoUsableCost(cost) || (units !== 0 && cogs / units > CASE_COST * Math.max(posted, paid));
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
    const key = [code, store, add.priceType, add.posted, add.paid, add.vendorId, add.vendorName].join("\t");
    const held = rows.get(key);
    if (!held) rows.set(key, add);
    else {
      held.units += add.units;
      held.sales += add.sales;
      held.costed += add.costed;
      held.cogs += add.cogs;
    }
  }
  return { rows: [...rows.values()], stores, names };
};
