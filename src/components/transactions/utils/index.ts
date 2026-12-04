// Interfaces
import type { TransactionListItem } from "../../../interfaces";

/** A sale time as hh:mm:ss. The server sends it that way now; older rows came
 *  as hhmmss, leading zero optional. */
export const fmtTime = (raw: string) => {
  if (raw.includes(":")) return raw;
  const s = raw.length === 5 ? "0" + raw : raw;
  return `${s.slice(0, 2)}:${s.slice(2, 4)}:${s.slice(4)}`;
};

/** A payment line. Tenders come marked by their type or by their code, and
 *  neither is an item on the receipt. */
export const isTender = (line: TransactionListItem) =>
  String(line.sale_type ?? "").toLowerCase() === "tender" ||
  String(line.product_code ?? "").toLowerCase() === "tender";

/** A cancelled line: taken off before the sale closed, so it is not in the
 *  total. A refund is money out of the register and is. */
export const isCancelled = (line: TransactionListItem) =>
  String(line.sale_type ?? "").toLowerCase().includes("cancel");

/** A line's benefit stamps (FS, FSA, WIC), or null with none. */
export const renderStamps = (item: TransactionListItem) => {
  const stamps = [];
  if (item.fs > 0) stamps.push("FS");
  if (item.fsa > 0) stamps.push("FSA");
  if (item.wic > 0) stamps.push("WIC");
  return stamps.join(" · ") || null;
};

/** A line's type badge colour: grey when void, blue for tender, amber otherwise. */
export const typeBadgeClass = (isVoid: boolean, saleType: string) => {
  if (isVoid) return "bg-row_stripe text-brand_slate";
  return saleType === "Tender"
    ? "bg-blue-100 text-blue-800"
    : "bg-severity_watch_bg text-severity_watch_text";
};
