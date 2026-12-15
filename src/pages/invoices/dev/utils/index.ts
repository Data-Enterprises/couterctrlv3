// Interfaces
import type { InvoiceOption } from "../interfaces";

/** What the corrected choices carry, in words; null with nothing to carry, so "corrections applied" never promises
 *  something that does not exist. */
export const carriedText = (handEditCount: number, suggestedApplied: boolean): string | null => {
  const parts: string[] = [];
  if (handEditCount > 0) parts.push(`${handEditCount} ${handEditCount === 1 ? "correction" : "corrections"} typed by hand`);
  if (suggestedApplied) parts.push("the suggested corrections");
  return parts.length > 0 ? parts.join(" and ") : null;
};

/** The things you can do with a read file, each with how it differs from the others. */
export const invoiceOptions = (carrying: string | null): InvoiceOption[] => [
  {
    id: "raw",
    title: "Raw CSV",
    caption: "Every record in the file, exactly as decoded",
    points: [
      "One row per record — lines, deals, allowances, taxes, the lot",
      "Nothing summed and nothing derived",
      "Corrections are NOT applied. This is what the file says, which is the thing to compare a corrected invoice against.",
    ],
  },
  {
    id: "lines",
    title: "Invoice lines CSV",
    caption: "The billed lines as awg_invoice_lines rows, the same rows Send writes",
    points: [
      "One row per billed line, keyed on invoice, delivery date and line number",
      "Extended costs unrounded, so an invoice's lines add up to AWG's total",
      "storeid is the store the file was read for, on every line",
      carrying
        ? `Corrections ARE applied — ${carrying}`
        : "Corrections are applied, when there are any",
    ],
    needsStore: true,
  },
  {
    id: "send",
    title: "Send",
    caption: "The billed lines to the pipeline, for the awg_invoice_lines table",
    points: [
      "Goes to invoices/awg_lines as the store the file was read for, which writes the lines for the pipeline to load",
      "The same rows as the Invoice lines CSV",
      carrying
        ? `Corrections ARE applied — ${carrying}`
        : "Corrections are applied, when there are any",
      "Every send is a new file. A value the table cannot hold refuses the whole send, and nothing is written",
    ],
    needsStore: true,
  },
];
