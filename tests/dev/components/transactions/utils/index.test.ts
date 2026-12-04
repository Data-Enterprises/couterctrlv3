import { describe, expect, it } from "vitest";
import {
  fmtTime,
  isCancelled,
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

describe("isCancelled", () => {
  it("marks cancelled lines, never refunds", () => {
    expect(isCancelled(line({ sale_type: "Cancelled" }))).toBe(true);
    expect(isCancelled(line({ sale_type: "Refunded" }))).toBe(false);
    expect(isCancelled(line({}))).toBe(false);
  });
});
