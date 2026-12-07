// Utils
import { formatBigNumber, formatCurrency2 } from "../../../../../utils";
import { ALL_TYPES } from "../../utils/lines";

/** Each table's columns, written out whole so Tailwind emits them. */
export const TABLE_COLS = {
  moneyAfter: "grid-cols-[minmax(0,1fr)_54px_90px_54px_90px]",
  threeCol: "grid-cols-[minmax(0,1fr)_70px_96px]",
  fourCol: "grid-cols-[minmax(0,1fr)_60px_84px_96px]",
  windowStore: "grid-cols-[66px_40px_96px_minmax(0,1fr)_140px_80px]",
  windowCashier: "grid-cols-[66px_minmax(0,1fr)_150px_80px]",
  footage: "grid-cols-[150px_48px_minmax(0,1fr)_66px_84px]",
  cashiers: "grid-cols-[minmax(0,1fr)_56px_76px_76px_140px]",
  items: "grid-cols-[minmax(0,1fr)_120px_60px_84px]",
  pricingStore: "grid-cols-[minmax(0,1fr)_120px_64px_64px_76px]",
  pricingCashier: "grid-cols-[minmax(0,1fr)_120px_70px_76px]",
  lanes: "grid-cols-[minmax(0,1fr)_70px_90px_90px]",
  leftOff: "grid-cols-[minmax(0,1fr)_80px_96px]",
  coaching: "grid-cols-[minmax(0,1fr)_70px_150px]",
  refunds: "grid-cols-[96px_minmax(0,1fr)_170px_80px]",
} as const;

/** A table's column set, by name. */
export type TableCols = keyof typeof TABLE_COLS;

/** What one event of each type is called on screen. */
const NOUN: Record<string, [string, string]> = {
  Voided: ["void", "voids"],
  Refunded: ["refund", "refunds"],
  "No Sale": ["No Sale", "No Sales"],
  Cancelled: ["cancelled sale", "cancelled sales"],
  Backup: ["backup", "backups"],
  Modified: ["modified line", "modified lines"],
  [ALL_TYPES]: ["exception", "exceptions"],
};

/** The type's word for one event, or many: "void", "voids". */
export const noun = (type: string, n = 2): string => {
  const [one, many] = NOUN[type] ?? [`${type} receipt`, `${type} receipts`];
  return n === 1 ? one : many;
};

/** A type as a crumb in the notebook's bar: "Voided", "All exceptions". */
export const typeLabel = (type: string): string => (type === ALL_TYPES ? "All exceptions" : type);

/** The figure a type is told in, with its word: "$1,488.20 voided", "86 No Sales". */
export const VERB: Record<string, string> = { Voided: "voided", Refunded: "refunded", Cancelled: "cancelled", Backup: "backed up" };

/** The fewest events a finding is drawn from; below it the check says there is not enough to go on. */
export const MIN_EVENTS = 20;
/** The fewest of one cashier's events to say anything about them. */
export const MIN_CASHIER_EVENTS = 10;
/** The fewest receipts a window holds to be worth pulling. */
export const MIN_WINDOW = 3;
/** Change on the usual, in percent, that reads as new rather than standing. */
export const NEW_PCT = 15;
/** Points a share has to be ahead of the other store's to read as standing out. */
export const AHEAD_PTS = 5;
/** Minutes after an event that a refund on the same lane by the same cashier counts as soon after. */
export const REFUND_SOON_MIN = 10;
/** Minutes either side of an event that a No Sale on the same lane counts as near. */
export const NO_SALE_NEAR_MIN = 2;
/** Receipts after an event that a paid out on the same lane counts as near: paid outs carry no time. */
export const PAID_OUT_NEAR_RECEIPTS = 5;
/** Minutes apart that one cashier ringing on two lanes reads as an overlapping login. */
export const OVERLAP_MIN = 2;

/** How long a notebook's exit plays before it closes, as Sales Investigate's. */
export const NOTEBOOK_EXIT_MS = 220;

/** Dollars to the cent: "$1,488.20". */
export const money = (n: number): string => formatCurrency2(n);

/** A whole count with commas. */
export const count = (n: number): string => formatBigNumber(Math.round(n), 0);

/** A share as a whole percent: "36%". */
export const pct = (part: number, whole: number): string => `${whole > 0 ? Math.round((part / whole) * 100) : 0}%`;

/** A share as a number of percent, for bars. */
export const pctOf = (part: number, whole: number): number => (whole > 0 ? (part / whole) * 100 : 0);

/** A count with its word: "1 void", "61 voids". */
export const counted = (n: number, type: string): string => `${count(n)} ${noun(type, n)}`;

/** An hour as a person reads it: 18 is "6 pm". */
export const hourText = (h: number): string => {
  const hh = h % 24;
  return `${hh % 12 === 0 ? 12 : hh % 12} ${hh < 12 ? "am" : "pm"}`;
};

/** A run of hours: 18 to 22 is "6 pm – 10 pm". */
export const hoursText = (from: number, to: number): string => `${hourText(from)} – ${hourText(to)}`;

/** A day as "Fri 11/20". */
export const dayText = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(y, m - 1, d).getDay()];
  return `${wd} ${m}/${d}`;
};

/** A weekday's short name for a date. */
export const weekdayText = (iso: string): string => dayText(iso).split(" ")[0];

/** A store's short name for sentences: its number, the part before " - ". */
export const shortName = (name: string): string => name.split(" - ")[0] || name;

/** A cashier's name for a sentence: the register's name as it is. */
export const firstWords = (name: string): string => name.trim();

/** Days of a week from its first day, yyyy-mm-dd. */
export const daysFrom = (start: string, n = 7): string[] => {
  const [y, m, d] = start.split("-").map(Number);
  return Array.from({ length: n }, (_v, i) => {
    const dt = new Date(y, m - 1, d + i);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  });
};

/** A file name part with only letters, digits and dashes. */
export const fileSafe = (s: string): string => s.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
