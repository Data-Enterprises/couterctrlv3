import axios from "axios";

/**
 * AWG invoice lines to the server: `POST /invoices/awg_lines` in
 * `routers/invoices.py`.
 *
 * The Invoices page reads AWG's file in the browser and sends its billed lines
 * as rows of `awg_invoice_lines`. The server writes them as a CSV to the AWG
 * invoice bucket, where the pipeline loads them, and logs the drop.
 */

const authHeader = (token: string) => ({
  Authorization: "Bearer " + token,
});

/** One billed line: a row of `awg_invoice_lines` without `storeid` and
 *  `awg_file_name`, which the request gives once. "" is NULL. */
export type AwgInvoiceLine = Record<string, string | number | boolean>;

export interface AwgInvoiceLinesRequest {
  storeid: number;
  /** The AWG file the lines were read from, written on every row. */
  awg_file_name: string;
  lines: AwgInvoiceLine[];
}

export interface AwgInvoiceLinesResp {
  error: number;
  success: boolean;
  msg: string;
  bucket?: string | null;
  /** The CSV's key, stamped with the send time, so a re-send never
   *  overwrites a file that loaded rows name as their source. */
  key?: string | null;
  line_count?: number | null;
  invoice_count?: number | null;
  /** Whether the drop reached table_update_log. */
  logged?: boolean | null;
}

/** House convention: a refusal is an HTTP 200 carrying `error: 1`, so
 *  `res.ok` proves nothing on its own. */
export const invoiceFailed = (j: { error: number; success: boolean }) =>
  j.error !== 0 || j.success === false;

/** One store's lines from one AWG file. Every value is checked against the
 *  table's columns before anything is written; a bad one refuses the lot. */
export const sendAwgInvoiceLines = (
  url: string,
  token: string,
  body: AwgInvoiceLinesRequest,
) =>
  axios({
    method: "POST",
    headers: authHeader(token),
    url: url + "invoices/awg_lines",
    data: body,
  });
