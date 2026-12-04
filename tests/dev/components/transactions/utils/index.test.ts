import { describe, expect, it } from "vitest";
import {
  cancelReversals,
  fmtTime,
  isTender,
} from "@/components-dev/transactions/utils";
import type { TransactionListItem } from "@/interfaces";

const line = (over: Partial<TransactionListItem>) =>
  ({
    sale_type: "Sale",
    product_code: "100",
    product_description: "ITEM",
    total_sales: 1,
    net_sales: 1,
    qty: 1,
    total_rounded_tax: 0,
    is_coupon: 0,
    coupon_amount: 0,
    ...over,
  }) as TransactionListItem;

describe("fmtTime", () => {
  it("reads the old hhmmss times", () => {
    expect(fmtTime("135120")).toBe("13:51:20");
    expect(fmtTime("95120")).toBe("09:51:20");
  });

  it("leaves the server's hh:mm:ss times as they are", () => {
    expect(fmtTime("13:51:20")).toBe("13:51:20");
  });
});

describe("isTender", () => {
  it("knows a tender by its type or by its code", () => {
    expect(isTender(line({ sale_type: "Tender" }))).toBe(true);
    expect(isTender(line({ sale_type: "Sale", product_code: "Tender" }))).toBe(true);
    expect(isTender(line({}))).toBe(false);
  });
});

describe("cancelReversals", () => {
  const cancel = line({ sale_type: "Cancelled", product_code: "7315002841", total_sales: 1394.64, qty: 468 });
  const reversal = line({ sale_type: "Refunded", product_code: "7315002841", total_sales: -1394.64, qty: -468 });

  it("pairs a Refunded line that undoes a Cancelled line", () => {
    const undone = cancelReversals([line({}), cancel, reversal]);
    expect([...undone]).toEqual([reversal]);
  });

  it("keeps a refund with no Cancelled line to undo", () => {
    const refund = line({ sale_type: "Refunded", total_sales: -5.99, qty: -1 });
    expect(cancelReversals([line({}), refund]).size).toBe(0);
  });

  it("keeps a refund of a different item or amount", () => {
    const other = line({ sale_type: "Refunded", product_code: "999", total_sales: -1394.64, qty: -468 });
    const partial = line({ sale_type: "Refunded", product_code: "7315002841", total_sales: -2.98, qty: -1 });
    expect(cancelReversals([cancel, other, partial]).size).toBe(0);
  });

  it("pairs each Cancelled line only once", () => {
    const second = { ...reversal } as TransactionListItem;
    expect([...cancelReversals([cancel, reversal, second])]).toEqual([reversal]);
  });
});
