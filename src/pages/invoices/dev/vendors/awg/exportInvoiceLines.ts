// Utils
import { rowsToCsv } from "../../../../../utils/csvExport";
import { Decimal } from "../../core/Decimal";
import { COST_CORRECTED } from "./cost";
import { RETAIL_CORRECTED } from "./retail";
import { reconcileAll } from "./reconcile";
import { invoiceTotals } from "./totals";
import {
  calendarDate,
  exportLines,
  four,
  productCode,
  text,
  type ExportLine,
} from "./exportLines";

// Interfaces
import type { AwgInvoiceLine } from "../../../../../api/invoices";
import type { AwgInvoice } from "./group";

/**
 * The billed lines as rows of `awg_invoice_lines`: what Send posts, and what
 * the Invoice lines CSV downloads.
 *
 * The columns are the table's, in its order, without the three lineage
 * columns: the pipeline stamps those from the object it picked up. `storeid`
 * is the store chosen for the file before it was read, on every line;
 * `store_nbr` keeps the number AWG gives each invoice. Send gives `storeid`
 * and `awg_file_name` once, so a line carries neither.
 *
 * Money is written exactly as the page holds it: per-case cost at four places
 * and extended cost unrounded, so an invoice's `ext_cost` sums to AWG's total
 * once rounded. Dates are ISO, booleans `true` / `false`, blanks are NULL.
 */

export const INVOICE_LINE_COLUMNS = [
  "storeid",
  "invoice_nbr",
  "delivery_date",
  "line_number",
  "store_nbr",
  "retail_dept",
  "facility",
  "delivery_fees",
  "pallet_allowances",
  "reconciled",
  "suggested",
  "product_code",
  "item_code",
  "ordered_item_code",
  "sub_code",
  "description",
  "size",
  "pack",
  "random_weight",
  "weight",
  "deal_seqnum",
  "cases",
  "order_qty",
  "case_cost",
  "net_case_cost",
  "gross_ext_cost",
  "allowance",
  "ext_cost",
  "freight",
  "retail_price",
  "pricing_unit",
  "ext_retail",
  "edited",
  "deferred_bill_date",
  "awg_file_name",
] as const;

type Column = (typeof INVOICE_LINE_COLUMNS)[number];
type Line = Partial<
  Record<Exclude<Column, "storeid" | "awg_file_name">, string | number | boolean>
>;

/** The lines, and the invoices left out for a delivery date that could not be
 *  read: the table keys on the date. */
export interface InvoiceLines {
  lines: AwgInvoiceLine[];
  undatedInvoices: string[];
}

/** The download, with the invoices it left out. */
export interface InvoiceLinesExport {
  csv: string;
  fileName: string;
  undatedInvoices: string[];
}

/** `2020-08-31`, or "" for a date that is not one. */
const isoDate = (value: unknown): string =>
  calendarDate(value)?.toISOString().slice(0, 10) ?? "";

const decimal = (value: unknown): string =>
  value instanceof Decimal ? value.toString() : "";

/** `invoicelines_export_<AWG file>.csv`: the name the server gives the file
 *  it writes, without the store and send time it adds. */
export const invoiceLinesFileName = (awgFileName: string): string =>
  `invoicelines_export_${awgFileName.replace(/\.[^.]*$/, "") || "awg_invoices"}.csv`;

export const awgInvoiceLines = (invoices: AwgInvoice[]): InvoiceLines => {
  const totals = new Map(invoices.map((invoice) => [invoice, invoiceTotals(invoice)]));
  const reconciliation = reconcileAll(invoices);
  const reconciled = new Map(
    invoices.map((invoice, at) => [invoice, reconciliation[at].ok]),
  );

  const lineRow = (line: ExportLine): Line => {
    const { invoice, record } = line;
    const f = record.fields;
    const figures = totals.get(invoice)!;
    const ordered = text(f.item_code_ord);
    return {
      invoice_nbr: invoice.invoiceNbr,
      delivery_date: isoDate(invoice.deliveryDate),
      line_number: line.lineNumber,
      store_nbr: invoice.storeNbr,
      retail_dept: invoice.retailDept,
      facility: text(f.facility),
      delivery_fees: figures.deliveryFees.toString(),
      pallet_allowances: figures.palletAllowances.toString(),
      reconciled: reconciled.get(invoice) === true,
      suggested: invoice.suggested === true,
      product_code: productCode(f.upc_code),
      item_code: text(f.item_code_bil),
      ordered_item_code: /^0*$/.test(ordered) ? "" : ordered,
      sub_code: text(f.sub_code).trim(),
      description: text(f.item_desc),
      size: text(f.size),
      pack: line.pack.toString(),
      random_weight: line.randomWeight,
      weight: decimal(f.pallet_weight),
      deal_seqnum: text(f.deal_seqnum),
      cases: line.cases.toString(),
      order_qty: decimal(f.order_qty),
      case_cost: four(line.caseCost),
      net_case_cost: four(line.netCaseCost),
      gross_ext_cost: line.gross.toString(),
      allowance: line.allowance.toString(),
      ext_cost: line.net.toString(),
      freight: decimal(f.freight),
      retail_price: line.retailPrice.toString(),
      pricing_unit: line.pricingUnit.toString(),
      ext_retail: figures.lineRetails[line.lineNumber - 1]?.toString() ?? "",
      // Typed by hand only: a suggested correction says so in `suggested`.
      edited: f[COST_CORRECTED] === "Y" || f[RETAIL_CORRECTED] === "Y",
      deferred_bill_date:
        f.deferd_bill_flag === "Y" ? isoDate(f.deferd_bill_date) : "",
    };
  };

  const undated: string[] = [];
  for (const invoice of invoices) {
    if (invoice.lineItems.length > 0 && calendarDate(invoice.deliveryDate) === null) {
      undated.push(invoice.invoiceNbr);
    }
  }

  return {
    lines: exportLines(invoices)
      .filter((line) => calendarDate(line.invoice.deliveryDate) !== null)
      .map(lineRow),
    undatedInvoices: undated,
  };
};

export const awgInvoicesToLinesCsv = (
  invoices: AwgInvoice[],
  awgFileName: string,
  storeid: number,
): InvoiceLinesExport => {
  const { lines, undatedInvoices } = awgInvoiceLines(invoices);
  const rows = lines.map((line) => {
    const row: AwgInvoiceLine = {
      ...line,
      storeid: storeid || "",
      awg_file_name: awgFileName,
    };
    return INVOICE_LINE_COLUMNS.map((column) => row[column] ?? "");
  });
  return {
    csv: rowsToCsv([...INVOICE_LINE_COLUMNS], rows),
    fileName: invoiceLinesFileName(awgFileName),
    undatedInvoices,
  };
};
