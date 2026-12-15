/** What can be taken from a read invoice file. */
export type InvoiceChoice = "raw" | "lines" | "send";

/** One of them, with what it carries. */
export interface InvoiceOption {
  id: InvoiceChoice;
  title: string;
  caption: string;
  points: string[];
  /** The lines go out under the file's store, downloaded or sent. */
  needsStore?: boolean;
}
