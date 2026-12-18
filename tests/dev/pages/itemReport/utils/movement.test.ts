import { describe, expect, it } from "vitest";
import { buildReport } from "@/pages/itemReport/dev/utils/report";
import type { ReceivedLine, SubDeptMargin } from "@/interfaces";

/*
 * Unit Movement on Item Actions: received less sold over the last 14 days,
 * held to the days sales were read for.
 */

const sale = (date: string, qty: number, weight = 0) =>
  ({
    product_code: "111",
    product_description: "COKE 12 PK",
    sub_department_description: "Soft Drinks",
    vendor_name: "Coke",
    sale_date: `${date}T00:00:00`,
    qty,
    weight,
    net_sales: qty * 2,
    net_cost: 1,
    cost: 1,
    case_size: 1,
  }) as unknown as SubDeptMargin;

const line = (date: string, sellingUnits: number) =>
  ({ productCode: "111", date: `${date}T00:00:00`, sellingUnits, unitCost: 1, vendorName: "Coke" }) as unknown as ReceivedLine;

/** The week 4-10 Dec, with the week before it as the last-week rows. */
const movementOf = (
  ty: SubDeptMargin[],
  lw: SubDeptMargin[],
  receipts: ReceivedLine[],
  start = "2026-12-04",
) => {
  const [item] = buildReport(["111"], ty, lw, [], { "111": receipts }, {}, start, "2026-12-10");
  return item;
};

describe("Item Actions' unit movement", () => {
  it("takes 14 days of sales from what was received", () => {
    const item = movementOf(
      [sale("2026-12-10", 30), sale("2026-12-04", 10)],
      [sale("2026-11-27", 20)],
      [line("2026-12-08", 48), line("2026-11-27", 24)],
    );
    expect(item.movement).toEqual({
      days: 14,
      start: "2026-11-27",
      received: 72,
      sold: 60,
      net: 12,
      deliveries: 2,
    });
  });

  it("leaves out a delivery from before the span", () => {
    const item = movementOf([sale("2026-12-10", 5)], [], [line("2026-12-08", 24), line("2026-11-26", 100)]);
    expect(item.movement).toMatchObject({ received: 24, sold: 5, net: 19, deliveries: 1 });
  });

  it("counts a weighed item in pounds, to one decimal", () => {
    const item = movementOf([sale("2026-12-10", 12, 18.26)], [], [line("2026-12-08", 40)]);
    expect(item.movement).toMatchObject({ received: 40, sold: 18.3, net: 21.7 });
  });

  it("narrows to the days sales are held for, counting a shared day once", () => {
    const item = movementOf(
      [sale("2026-12-08", 4)],
      [sale("2026-12-08", 4), sale("2026-12-01", 6)],
      [line("2026-11-30", 50)],
      "2026-12-08",
    );
    expect(item.movement).toEqual({ days: 10, start: "2026-12-01", received: 0, sold: 10, net: -10, deliveries: 0 });
  });

  it("has nothing to say about an item that neither arrived nor sold in the span", () => {
    const [item] = buildReport(["111"], [], [], [sale("2025-12-10", 3)], {}, {}, "2026-12-04", "2026-12-10");
    expect(item.movement).toBeNull();
    expect(item.sinceDelivery).toBeNull();
  });

  it("still anchors what is left to the last delivery", () => {
    const item = movementOf(
      [sale("2026-12-10", 30), sale("2026-12-04", 10)],
      [],
      [line("2026-12-08", 48)],
    );
    expect(item.sinceDelivery).toMatchObject({ received: 48, sold: 30, left: 18 });
  });
});
