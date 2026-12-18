import { describe, expect, it } from "vitest";
import { parseAwgFile } from "@/pages/invoices/dev/vendors/awg";
import { applyEdits, ALL_INVOICES, type InvoiceEdit } from "@/pages/invoices/dev/vendors/awg/applyEdit";
import {
  INVOICE_LINE_COLUMNS,
  awgInvoicesToLinesCsv,
  invoiceLinesFileName,
} from "@/pages/invoices/dev/vendors/awg/exportInvoiceLines";

/** One AWG invoice from the sample file: a billed line, its two deals, the
 *  delivery charge record and the invoice total. */
const FILE = [
  "0190980210986010202008310002H000000151998{00000000N0000000000000000101020865000000     G MEDAL FLOUR IRC      0224985FN G914545 LB  0028H00{000000{007060B00197685F0000{4687I0001000000000{0002H000000000000",
  "0290980210986010202008310002H000000000000{00000000N0000000000000000101020865000000     1234961  2020082920200928 0052500G914545 LB  0028H00{000000{007060B00197685F0000{4687I000101REG0000{0002H000000000000",
  "0290980210986010202008310002H000000000000{00000000N0000000000000000101020865000000     1234961  2020082920200928 0404376G914545 LB  0028H00{000000{007060B00197685F0000{4687I000102REG0000{0002H000000000000",
  "1190980210986010202008310000{000000000000{00000000N               0000000000000000                            00000000              0000{00{000000{                          0000000000000{0000000          ",
  "1990980210986010202008310002H000000151998{00000000N               0101000000000000                            0000456876            0000{00{000000{000000{00197685F000000000{0000000224985F0000000",
].join("\n");

const AWG_FILE = "ELVC9100.txt";
const DOC = "9098-0210986";

const exported = (edits: InvoiceEdit[] = [], file = FILE) =>
  awgInvoicesToLinesCsv(applyEdits(parseAwgFile(file).invoices, edits), AWG_FILE, 1008);

/** The first data row, by column name. The sample's values carry no commas. */
const firstRow = (csv: string): Record<string, string> => {
  const [head, row] = csv.split("\n");
  const values = row.split(",");
  return Object.fromEntries(head.split(",").map((name, i) => [name, values[i]]));
};

describe("the invoice lines export", () => {
  it("writes the table's columns, then one row per billed line", () => {
    const lines = exported().csv.split("\n");
    expect(lines[0]).toBe(INVOICE_LINE_COLUMNS.join(","));
    expect(lines).toHaveLength(2);
  });

  it("keys the line on the invoice, its delivery date and line number", () => {
    const row = firstRow(exported().csv);
    expect(row.invoice_nbr).toBe("0210986");
    expect(row.delivery_date).toBe("2020-08-31");
    expect(row.line_number).toBe("1");
    expect(row.store_nbr).toBe("9098");
    expect(row.storeid).toBe("1008");
  });

  it("writes the chosen store on every line, whatever AWG numbers the invoice", () => {
    // The same invoice again under AWG store 9099: two AWG stores, one storeid.
    const other = FILE.split("\n").map((line) => `${line.slice(0, 2)}9099${line.slice(6)}`);
    const lines = exported([], `${FILE}\n${other.join("\n")}`).csv.split("\n").slice(1);
    expect(lines).toHaveLength(2);
    expect(lines.map((line) => line.split(",")[0])).toEqual(["1008", "1008"]);
    expect(lines.map((line) => line.split(",")[4])).toEqual(["9098", "9099"]);
  });

  it("carries the line's figures as the page has them", () => {
    const row = firstRow(exported().csv);
    expect(row.description).toBe("G MEDAL FLOUR IRC");
    expect(row.cases).toBe("28");
    expect(row.ext_cost).toBe("15199.80");
    expect(row.delivery_fees).toBe("0.00");
    expect(row.reconciled).toBe("true");
    expect(row.suggested).toBe("false");
    expect(row.edited).toBe("false");
    expect(row.awg_file_name).toBe(AWG_FILE);
  });

  it("marks a line corrected by hand, with the corrected figure", () => {
    const row = firstRow(
      exported([
        { docId: DOC, kind: "line", field: "cost_ext", value: "1500.00", rowIndex: 0 },
      ]).csv,
    );
    expect(row.ext_cost).toBe("1500.00");
    expect(row.edited).toBe("true");
    expect(row.reconciled).toBe("false");
  });

  it("says when the suggested corrections are on, under the same name", () => {
    const { csv, fileName } = exported([
      { docId: ALL_INVOICES, kind: "suggested", field: "", value: "" },
    ]);
    expect(firstRow(csv).suggested).toBe("true");
    expect(fileName).toBe(exported().fileName);
  });

  it("writes a delivery date typed as 08/31/2020 the ISO way", () => {
    const row = firstRow(
      exported([{ docId: DOC, kind: "header", field: "delv_date", value: "09/01/2020" }]).csv,
    );
    expect(row.delivery_date).toBe("2020-09-01");
  });

  it("leaves out an invoice whose delivery date cannot be read, and names it", () => {
    const { csv, undatedInvoices } = exported([
      { docId: DOC, kind: "header", field: "delv_date", value: "31/31/2020" },
    ]);
    expect(csv.split("\n")).toHaveLength(1);
    expect(undatedInvoices).toEqual(["0210986"]);
  });
});

describe("invoiceLinesFileName", () => {
  it("names the file for the pipeline's invoicelines entity", () => {
    expect(invoiceLinesFileName("Sample_Electronic_Invoice_File_-_ELVC9100.txt")).toBe(
      "invoicelines_export_Sample_Electronic_Invoice_File_-_ELVC9100.csv",
    );
    expect(invoiceLinesFileName("")).toBe("invoicelines_export_awg_invoices.csv");
  });
});
