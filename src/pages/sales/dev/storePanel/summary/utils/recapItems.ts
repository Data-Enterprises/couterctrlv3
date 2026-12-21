// Utils
import { calculateCogs } from "../../../../../../utils/cogs";
import { countedRows } from "../../../../../../utils/hashSubs";
import { rowPricedUnits } from "../../../../../../utils/pricedUnits";

// Interfaces
import type { SubDeptMargin } from "../../../../../../interfaces";
import type { RecapItem, RecapVendorPart } from "../interfaces/index";

/** What a row with no vendor on it is filed under: the Vendors filter's
 *  option for them, and a dash in the Vendor column. */
export const NO_VENDOR = "No Vendor";

/** The row's vendor. Some POS feeds send 0 (or 00, 000) for "no vendor"
 *  rather than nothing, and it showed as a vendor called 0. */
const vendorOf = (r: SubDeptMargin) => {
  const name = String(r.vendor_name ?? "").trim();
  return !name || /^0+$/.test(name) ? NO_VENDOR : name;
};

/** A text field as text. Some feeds send a description or code that is all
 *  digits as a number, and the item view's sort and search call string methods. */
const textOf = (value: unknown) => String(value ?? "");

/**
 * One row per item for a day, for the Items Sold export and the item view.
 *
 * `subs/subs` splits an item's day by price type and vendor, so a can of soda
 * that rang at regular and on sale comes back as two rows. The export wants
 * the item, so they are folded together on the product code. The endpoint
 * already signs refunds and drops voids, so a plain sum is the item's day.
 *
 * The name comes from the row that took the most money: two rows of one code
 * can carry different spellings, and the main one is the one people know.
 */
export const foldItems = (rows: SubDeptMargin[]): RecapItem[] => {
  const byCode = new Map<string, { item: RecapItem; nameNet: number }>();
  for (const r of countedRows(rows)) {
    const net = r.total_sales - r.total_tax;
    const code = textOf(r.product_code);
    const held = byCode.get(code) ?? {
      item: {
        code,
        name: textOf(r.product_description),
        subDeptId: r.sub_department,
        subDeptName: textOf(r.sub_department_description),
        units: 0,
        pounds: 0,
        net: 0,
        cogs: 0,
        costed: 0,
        vendors: [],
      },
      nameNet: -Infinity,
    };
    held.item.units += r.qty || 0;
    held.item.pounds += r.weight || 0;
    held.item.net += net;
    const sold = rowPricedUnits(r);
    const cogs = calculateCogs(
      r.net_cost || 0,
      r.cost || 0,
      r.case_size || 0,
      r.qty,
      r.weight || 0,
    );
    if (sold > 0 && cogs > 0) {
      held.item.cogs += cogs;
      held.item.costed += sold;
    }
    const name = vendorOf(r);
    let part: RecapVendorPart | undefined = held.item.vendors.find(
      (v) => v.vendor === name,
    );
    if (!part) {
      part = { vendor: name, units: 0, pounds: 0, net: 0 };
      held.item.vendors.push(part);
    }
    part.units += r.qty || 0;
    part.pounds += r.weight || 0;
    part.net += net;
    if (net > held.nameNet) {
      held.item.name = textOf(r.product_description);
      held.item.subDeptId = r.sub_department;
      held.item.subDeptName = textOf(r.sub_department_description);
      held.nameNet = net;
    }
    byCode.set(code, held);
  }
  return [...byCode.values()].map((h) => {
    h.item.vendors.sort((a, b) => b.net - a.net);
    return h.item;
  });
};
