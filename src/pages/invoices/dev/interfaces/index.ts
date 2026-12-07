/** What can be taken from a read invoice file. */
export type InvoiceChoice = "raw" | "orders" | "send";

/** One of them, with what it carries. */
export interface InvoiceOption {
  id: InvoiceChoice;
  title: string;
  caption: string;
  points: string[];
  /** Only the send is per store: the endpoint takes one. */
  needsStore?: boolean;
}
