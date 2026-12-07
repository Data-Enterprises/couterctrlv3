// Interfaces
import type { ExceptionLine } from "../api/exceptionLines";

/** Sale types the exception table carries that are not exceptions: how a basket was paid, and notes. */
export const NOT_EXCEPTIONS = new Set(["Tender", "Description", "Sale"]);

/** True when a line is an exception a person should count (not a tender or a note). */
export const isExceptionLine = (line: Pick<ExceptionLine, "sale_type">) =>
  !NOT_EXCEPTIONS.has(line.sale_type);

/** The register's clock as digits padded to an even length: "93045" is 09:30:45. */
const clockDigits = (raw: string | null | undefined): string | null => {
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length < 3) return null;
  return digits.length % 2 === 1 ? `0${digits}` : digits;
};

/** The hour (0 to 23) a line was rung in, or null when the register sent no time. */
export const hourOfLine = (line: Pick<ExceptionLine, "sale_start_time">): number | null => {
  const digits = clockDigits(line.sale_start_time);
  if (!digits) return null;
  const hour = Number(digits.slice(0, 2));
  return hour >= 0 && hour <= 23 ? hour : null;
};

/** The time a line was rung, as a person reads it: "93045" becomes "9:30 am". */
export const clockOfLine = (line: Pick<ExceptionLine, "sale_start_time">): string => {
  const digits = clockDigits(line.sale_start_time);
  if (!digits) return "";
  const h = Number(digits.slice(0, 2));
  const m = digits.slice(2, 4);
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? "am" : "pm"}`;
};

/** An hour as the range a person reads: 17 becomes "5 pm – 6 pm". */
export const hourRangeLabel = (hour: number): string => {
  const one = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "am" : "pm"}`;
  return `${one(hour)} – ${one((hour + 1) % 24)}`;
};

/** The register a line was rung on, as a key: its terminal, trimmed. */
export const laneKeyOf = (line: Pick<ExceptionLine, "terminal">): string =>
  String(line.terminal ?? "").trim();

/** A lane key as its label. A line with no terminal still gets a row. */
export const laneLabel = (key: string): string => (key ? `Lane ${key}` : "Lane —");

/** The cashier a line was rung by, as a key: their number at the register. */
export const cashierKeyOf = (line: Pick<ExceptionLine, "cashier_number">): string =>
  String(line.cashier_number ?? "").trim();

/** The cashier's name as the register has it, or their number when it has none. */
export const cashierLabelOf = (
  line: Pick<ExceptionLine, "cashier_number" | "cashier_name">,
): string => line.cashier_name?.trim() || `Cashier ${cashierKeyOf(line) || "—"}`;

/** The yyyy-mm-dd day a line was rung. */
export const dayOfLine = (line: Pick<ExceptionLine, "sale_date">): string =>
  line.sale_date.split("T")[0];

/** The sale number a person reads, from a receipt id (storeid-sale_id-terminal-M-D-Y). */
export const saleNumberOf = (saleId: string): string => saleId.split("-")[1] ?? saleId;
