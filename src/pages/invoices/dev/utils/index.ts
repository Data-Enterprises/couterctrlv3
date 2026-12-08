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

/** The three things you can do with a read file, each with how it differs from the others. */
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
    id: "orders",
    title: "Orders CSV",
    caption: "The invoices in the POS order layout, ready to load",
    points: [
      "One row per billed line, one order per invoice",
      "Costs worked out per case, money at four places",
      "storeid and vendor_id are left for the pipeline — the file carries AWG's own store number per invoice, and a file can hold several stores",
      carrying
        ? `Corrections ARE applied — ${carrying}`
        : "Corrections are applied, when there are any",
      "Named _orders_corrected.csv when the suggested set is on, so two downloads are never mistaken for each other",
    ],
  },
  {
    id: "send",
    title: "Send",
    caption: "Upload the file for the server to decode and archive",
    points: [
      "Goes to invoices/parse_edi against the chosen store",
      carrying
        ? `Corrections ARE applied — the file is rebuilt with ${carrying} written into it`
        : "Corrections are written into the file when there are any",
      "The server decodes what it receives, so what it archives is what you corrected",
    ],
    needsStore: true,
  },
];
