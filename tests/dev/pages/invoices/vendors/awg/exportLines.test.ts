import { describe, expect, it } from "vitest";
import { Decimal } from "@/pages/invoices/dev/core/Decimal";
import type { ParsedRecord } from "@/pages/invoices/dev/core/types";
import type { AwgInvoice } from "@/pages/invoices/dev/vendors/awg/group";
import { dealAllowances, dealsByLine } from "@/pages/invoices/dev/vendors/awg/allowances";
import {
  calendarDate,
  exportLines,
  four,
  productCode,
} from "@/pages/invoices/dev/vendors/awg/exportLines";

/**
 * The billed lines every export is built from, and the arithmetic under them:
 * the per-case division, the per-pound deal correction the invoice total
 * depends on, the UPC rule and the delivery date.
 */

const record = (
  recordType: string,
  fields: Record<string, unknown>,
): ParsedRecord =>
  ({ recordType, lineNumber: 1, known: true, raw: "", fields }) as ParsedRecord;

const line = (fields: Record<string, unknown>) => record("01", fields);
const deal = (fields: Record<string, unknown>) => record("02", fields);

const invoiceOf = (over: Partial<AwgInvoice> = {}): AwgInvoice => ({
  storeNbr: "5401",
  invoiceNbr: "0087755",
  retailDept: "01",
  deliveryDate: "2026-04-26",
  lineItems: [],
  deals: [],
  palletAllowances: [],
  taxes: [],
  exceptions: [],
  shipperComponents: [],
  deliveryCharges: [],
  total: null,
  ...over,
});

/** A plain cased line: 10 cases, pack 12, $21.00 a case, $210.00 extended. */
const casedLine = () =>
  line({
    item_desc: "BST CH KETTL JALPENO",
    size: "8 OZ",
    upc_code: "000007003866473",
    item_code_bil: "166473",
    case_qty_billed: new Decimal(10n, 0),
    pack: new Decimal(12n, 0),
    mbr_case_cost: new Decimal(2100n, 2),
    mbr_ext_case_cost: new Decimal(21000n, 2),
    cost_ext: new Decimal(21000n, 2),
    retail_price: new Decimal(299n, 2),
    retail_pricing_unit: new Decimal(1n, 0),
    rwi: "N",
  });

describe("the billed lines", () => {
  it("are one per billed line, numbered within the invoice", () => {
    const lines = exportLines([invoiceOf({ lineItems: [casedLine(), casedLine()] })]);
    expect(lines.map((l) => l.lineNumber)).toEqual([1, 2]);
  });

  it("divide cost by the cases, at four places", () => {
    const [l] = exportLines([invoiceOf({ lineItems: [casedLine()] })]);
    expect(l.cases).toBe(10n);
    expect(l.pack).toBe(12n);
    expect(four(l.caseCost)).toBe("21.0000");
    expect(four(l.netCaseCost)).toBe("21.0000");
  });

  it("skip an invoice that billed nothing", () => {
    const lines = exportLines([
      invoiceOf({ lineItems: [] }),
      invoiceOf({ lineItems: [casedLine()] }),
    ]);
    expect(lines).toHaveLength(1);
  });
});

describe("the UPC rule", () => {
  it("drops AWG's two zeros of padding", () => {
    expect(productCode("000007003866473")).toBe("0007003866473");
  });

  it("blanks a line with no UPC rather than writing zeros", () => {
    // Random-weight meat carries no UPC. A code of zeros is not a code.
    expect(productCode("000000000000000")).toBe("");
  });

  it("leaves a code that is not 15 wide alone", () => {
    expect(productCode("0007003866473")).toBe("0007003866473");
  });
});

/** A read date as ISO, or null. */
const iso = (value: unknown) =>
  calendarDate(value)?.toISOString().slice(0, 10) ?? null;

describe("the delivery date", () => {
  it("reads the file's own form", () => {
    expect(iso("2020-08-31")).toBe("2020-08-31");
  });

  it("reads a date typed month first", () => {
    // The delivery date is hand-correctable, and this is what gets typed.
    expect(iso("08/31/2020")).toBe("2020-08-31");
    expect(iso("8/31/2020")).toBe("2020-08-31");
  });

  it("refuses a date that is not one, rather than guessing", () => {
    expect(calendarDate("31/04/2020")).toBeNull();
    expect(calendarDate("2020-02-30")).toBeNull();
    expect(calendarDate("last tuesday")).toBeNull();
    expect(calendarDate("")).toBeNull();
    expect(calendarDate(null)).toBeNull();
  });
});

/**
 * The allowances refactor split `dealAllowances` into a per-line grouping.
 * These hold it to what it returned before, which is what the invoice total
 * and the four reconciliation checks are built on.
 */
describe("deals, grouped by line", () => {
  const rwiLine = () =>
    line({
      rwi: "Y",
      // The line carries 000100; its deals extend it as 000101, 000102.
      deal_seqnum: "000100",
      pallet_weight: new Decimal(7619n, 2),
    });
  const plainLine = () => line({ rwi: "N", deal_seqnum: "000200" });

  it("takes a plain line's deal at face value", () => {
    const l = plainLine();
    const totals = dealAllowances(
      invoiceOf({
        lineItems: [l],
        deals: [deal({ deal_seqnum: "000201", deal_amount: new Decimal(500n, 2) })],
      }),
    );
    expect(totals.total.toString()).toBe("5.000000");
    // Face value is what the line was netted by, so nothing is left over.
    expect(totals.unnetted.toString()).toBe("0.000000");
  });

  it("reads a random-weight deal as rate times weight", () => {
    // $0.10/lb over 76.19 lb is $7.619, and the line was netted by $0.10.
    const l = rwiLine();
    const totals = dealAllowances(
      invoiceOf({
        lineItems: [l],
        deals: [deal({ deal_seqnum: "000101", deal_amount: new Decimal(1000n, 4) })],
      }),
    );
    expect(totals.total.toString()).toBe("7.619000");
    expect(totals.unnetted.toString()).toBe("7.519000");
  });

  it("adds up several deals on one line", () => {
    const l = plainLine();
    const totals = dealAllowances(
      invoiceOf({
        lineItems: [l],
        deals: [
          deal({ deal_seqnum: "000201", deal_amount: new Decimal(500n, 2) }),
          deal({ deal_seqnum: "000202", deal_amount: new Decimal(250n, 2) }),
        ],
      }),
    );
    expect(totals.total.toString()).toBe("7.500000");
  });

  it("still counts a deal whose line is missing, at face value", () => {
    // The grouping skips it -- there is no line to group it under -- so the
    // total adds it back explicitly. Dropping it would quietly shrink the
    // invoice's allowances.
    const totals = dealAllowances(
      invoiceOf({
        lineItems: [plainLine()],
        deals: [deal({ deal_seqnum: "999901", deal_amount: new Decimal(500n, 2) })],
      }),
    );
    expect(totals.total.toString()).toBe("5.000000");
    expect(totals.unnetted.toString()).toBe("0.000000");
  });

  it("reads deals at face value when per-pound is off", () => {
    // As-printed: no suggested corrections, so no rate-times-weight.
    const l = rwiLine();
    const grouped = dealsByLine(
      invoiceOf({
        lineItems: [l],
        deals: [deal({ deal_seqnum: "000101", deal_amount: new Decimal(1000n, 4) })],
      }),
      false,
    );
    const held = [...grouped.values()][0];
    expect(held.total.toString()).toBe(held.netted.toString());
  });
});
