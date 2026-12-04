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

/** Refunded lines that only undo a Cancelled line of the same sale (same item,
 *  opposite amount and qty). That is how the register logs a line cancel, so
 *  it is not a refund. Each Cancelled line pairs with one Refunded line. */
export const cancelReversals = (lines: TransactionListItem[]) => {
  const cancels = lines.filter((l) =>
    l.sale_type.toLowerCase().includes("cancel"),
  );
  const undone = new Set<TransactionListItem>();
  for (const line of lines) {
    if (!line.sale_type.toLowerCase().includes("refund")) continue;
    const at = cancels.findIndex(
      (c) =>
        c.product_code === line.product_code &&
        Math.abs(c.total_sales + line.total_sales) < 0.005 &&
        Math.abs((c.qty ?? 0) + (line.qty ?? 0)) < 0.0005,
    );
    if (at < 0) continue;
    undone.add(line);
    cancels.splice(at, 1);
  }
  return undone;
};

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
