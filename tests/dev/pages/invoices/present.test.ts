import { describe, expect, it } from "vitest";
import { Decimal } from "@/pages/invoices/dev/core/Decimal";
import type { ParsedRecord } from "@/pages/invoices/dev/core/types";
import type { AwgInvoice } from "@/pages/invoices/dev/vendors/awg/group";
import { applyEdits, ALL_INVOICES, type InvoiceEdit } from "@/pages/invoices/dev/vendors/awg/applyEdit";
import { presentInvoices, refusalText, undatedText, undoneText } from "@/pages/invoices/dev/present";

const record = (recordType: string, fields: Record<string, unknown>): ParsedRecord =>
  ({ recordType, lineNumber: 1, known: true, raw: "", fields }) as ParsedRecord;

/** Two lines: a "3 for $10.00" multi-buy, whose printed retail is 6 × 3.33,
 *  and a 28.54 lb ham with a $0.10/lb deal the line was netted by only once. */
const invoice = (): AwgInvoice => ({
  storeNbr: "5401",
  invoiceNbr: "0087755",
  retailDept: "01",
  deliveryDate: "2026-04-26",
  lineItems: [
    record("01", {
      item_desc: "CHIPS 3/$10",
      rwi: "N",
      case_qty_billed: new Decimal(1n, 0),
      pack: new Decimal(6n, 0),
      retail_pricing_unit: new Decimal(3n, 0),
      retail_price: new Decimal(1000n, 2),
      mbr_case_cost: new Decimal(1200n, 2),
      cost_ext: new Decimal(1200n, 2),
      ba_retail_ext: new Decimal(1998n, 2),
      deal_seqnum: "000100",
    }),
    record("01", {
      item_desc: "SMK HAM",
      rwi: "Y",
      case_qty_billed: new Decimal(1n, 0),
      pack: new Decimal(1n, 0),
      retail_pricing_unit: new Decimal(1n, 0),
      retail_price: new Decimal(0n, 2),
      mbr_case_cost: new Decimal(0n, 2),
      cost_ext: new Decimal(2990n, 2),
      ba_retail_ext: new Decimal(0n, 2),
      pallet_weight: new Decimal(2854n, 2),
      deal_seqnum: "000200",
    }),
  ],
  deals: [record("02", { deal_seqnum: "000201", deal_amount: new Decimal(1000n, 2) })],
  palletAllowances: [],
  taxes: [],
  exceptions: [],
  shipperComponents: [],
  deliveryCharges: [],
  total: null,
});

const SUGGESTED: InvoiceEdit = { docId: ALL_INVOICES, kind: "suggested", field: "", value: "" };

/** The page's view of the invoice after `edits`, as the hook builds it. */
const lines = (edits: InvoiceEdit[]) => {
  const parsed = [invoice()];
  const hand = edits.filter((edit) => edit.kind !== "suggested");
  const unsuggested = hand.length < edits.length ? applyEdits(parsed, hand) : undefined;
  return presentInvoices(applyEdits(parsed, edits), [], unsuggested)[0].lines;
};

describe("presentInvoices: what the suggested corrections changed", () => {
  it("marks nothing while they are off", () => {
    for (const line of lines([])) {
      expect(line.retailBefore).toBeNull();
      expect(line.costCounted).toBeNull();
    }
  });

  it("keeps the file's retail on a line whose retail they changed", () => {
    const [chips] = lines([SUGGESTED]);
    expect(chips.extRetail).toBe("20.00");
    expect(chips.retailBefore).toBe("19.98");
    expect(chips.costCounted).toBeNull();
  });

  it("gives what the totals count a line's cost as, when that differs from the cost shown", () => {
    const ham = lines([SUGGESTED])[1];
    expect(ham.extCost).toBe("29.90");
    expect(ham.costCounted).toBe("27.1460");
    expect(ham.retailBefore).toBeNull();
  });

  it("does not mark a retail typed by hand as a suggestion", () => {
    const typed: InvoiceEdit = {
      docId: "5401-0087755",
      kind: "line",
      field: "ba_retail_ext",
      value: "19.98",
      rowIndex: 0,
    };
    const [chips] = lines([typed, SUGGESTED]);
    expect(chips.extRetail).toBe("19.98");
    expect(chips.retailBefore).toBeNull();
  });
});

describe("undoneText", () => {
  const rows = presentInvoices([invoice()], []);
  const typed = (value: string, rowIndex: number): InvoiceEdit => ({
    docId: "5401-0087755",
    kind: "line",
    field: "cost_ext",
    value,
    rowIndex,
  });

  it("names the invoice and line one Ctrl+Z changed", () => {
    expect(undoneText([typed("9.00", 1)], [], rows)).toBe(
      "Undid the last change | invoice 0087755, line 2",
    );
  });

  it("counts the corrections that come back after discarding them all", () => {
    expect(undoneText([], [typed("9.00", 0), typed("8.00", 1)], rows)).toBe(
      "Put back 2 corrections",
    );
  });

  it("does not count the suggested set as a correction", () => {
    expect(undoneText([SUGGESTED, typed("9.00", 0)], [typed("9.00", 0)], rows)).toBe(
      "Undid the last change",
    );
  });
});

describe("undatedText", () => {
  it("names up to five invoices and counts the rest", () => {
    expect(undatedText(["0087755"])).toBe("No delivery date on 1 invoice — 0087755.");
    expect(undatedText(["1", "2", "3", "4", "5", "6"])).toBe(
      "No delivery date on 6 invoices — 1, 2, 3, 4, 5 and others.",
    );
  });
});

describe("refusalText", () => {
  const lines = [
    { invoice_nbr: "0210986", line_number: 1 },
    { invoice_nbr: "0210986", line_number: 2 },
  ];
  const failure = (data: unknown) => ({ response: { data } });

  it("gives the server's own reason for a refusal", () => {
    expect(refusalText(failure({ error: 1, success: false, msg: "No store" }), lines)).toBe(
      "No store",
    );
    expect(refusalText(failure({ detail: "That store is not assigned to you" }), lines)).toBe(
      "That store is not assigned to you",
    );
  });

  it("names the invoice and line of a value the table cannot hold", () => {
    const detail = [
      { loc: ["body", "lines", 1, "retail_dept"], msg: "String should have at most 3 characters" },
    ];
    expect(refusalText(failure({ detail }), lines)).toBe(
      "Invoice 0210986, line 2, retail_dept: String should have at most 3 characters",
    );
  });

  it("falls back when the server said nothing", () => {
    expect(refusalText(new Error("Network Error"), lines)).toBe(
      "The send could not be completed.",
    );
  });
});
