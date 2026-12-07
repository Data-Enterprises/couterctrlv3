// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpPaidOut } from "../../../../../features/dev/devLossPreventionSlice";
import type { TableCols } from "../utils";

/** One receipt's lines of the investigated type: a void of three lines is one event. */
export interface LpEvent {
  saleId: string;
  storeid: number;
  /** yyyy-mm-dd. */
  day: string;
  lane: string;
  cashier: string;
  cashierName: string;
  hour: number | null;
  /** Minutes after midnight, or null with no time. */
  minute: number | null;
  clock: string;
  /** The receipt's number on its lane, for what came just before and after. */
  saleNo: number;
  amount: number;
  qty: number;
  lines: ExceptionLine[];
  /** The items on it, biggest first. */
  items: { code: string; label: string; amount: number }[];
  discounted: boolean;
  coupon: boolean;
}

/** What came around one event: a refund on the same receipt or soon after, a paid out, a No Sale, the same item again. */
export interface Around {
  refundSame: LpEvent | null;
  /** The same item voided and refunded on this receipt, the refund paying money back. */
  voidedRefunded: boolean;
  refundSoon: LpEvent | null;
  paidOut: LpPaidOut | null;
  noSaleNear: boolean;
  sameItem: boolean;
}

/** A stretch on one day and lane worth pulling on tape: its hours and its events. */
export interface LpWindow {
  key: string;
  day: string;
  lane: string;
  from: number;
  /** The hour after the last one, so 18 to 22 reads "6 pm – 10 pm". */
  to: number;
  events: LpEvent[];
  amount: number;
}

/** A check on the Summary: "look" points somewhere to look, "clear" rules something out. */
export interface Check {
  q: string;
  a: string;
  state: "look" | "clear";
  /** What the step's line under its name says when this points somewhere to look. */
  flag?: string;
}

/** A row's dot: red is the lead, amber worth a look, grey nothing to do, navy a whole set. */
export type RowMark = "red" | "amber" | "grey" | "navy";

/** One row on a board's finding card; picking it turns the right-hand card to its slide. */
export interface BoardRow {
  key: string;
  label: string;
  detail: string;
  share: string;
  fig: string;
  mark: RowMark;
  figHot: boolean;
}

/** A tag's colour in a table cell. */
export type TagTone = "red" | "amber" | "grey";

/** A table cell: plain text, or text that is bold, hot (the figure that stands out) or a tag. */
export type Cell = string | { t: string; b?: boolean; hot?: boolean; tag?: TagTone };

/** A receipt a table row opens in the receipt rail. */
export interface ReceiptRef {
  saleId: string;
  saleDate: string;
  number: string;
}

/** One table row, its receipt if it is one, or the total line. */
export interface TableRow {
  cells: Cell[];
  receipt?: ReceiptRef;
  total?: boolean;
}

/** Something a list can do: copy text, download a CSV, or go somewhere in the notebook. */
export interface BoardAction {
  label: string;
  copy?: string;
  csv?: { name: string; head: string[]; rows: (string | number)[][] };
  /** A step or a cashier to open, read by the notebook. */
  go?: string;
}

/** One bar row: this side and the other, as text, the hot one marked; `tick` is a usual drawn as a line. */
export interface BarRow {
  label: string;
  sub?: string;
  a: number;
  b?: number;
  aText: string;
  bText?: string;
  hot?: boolean;
  tick?: number;
  extra?: string;
}

/** A segment of a share bar: its width in percent, its label and whose colour it takes. */
export interface ShareSeg {
  pct: number;
  label: string;
  tone: "lead" | "second" | "rest";
}

/** A piece of evidence on a slide, read top to bottom. */
export type Evidence =
  | {
      kind: "bars";
      title: string;
      key: { label: string; tone: "mine" | "theirs" | "tick" }[];
      firstHead: string;
      lastHead?: string;
      rows: BarRow[];
      note?: string;
    }
  | { kind: "pair"; boxes: { title: string; tone: "mine" | "theirs"; stats: { label: string; value: string; hot?: boolean }[] }[] }
  | {
      kind: "table";
      title?: string;
      boxed?: boolean;
      cols: TableCols;
      head: string[];
      /** The columns read right-aligned, by index. */
      right: number[];
      rows: TableRow[];
      note?: string;
      actions?: BoardAction[];
    }
  | { kind: "share"; title: string; stores: { name: string; mine: boolean; segs: ShareSeg[] }[] }
  | { kind: "links"; title: string; links: { cashier: string; name: string; what: string }[]; note?: string }
  | { kind: "facts"; intro?: string; rows: { k: string; v: string }[] }
  | { kind: "grid"; rows: GridRow[]; showCashier: boolean; note?: string };

/** One event in the receipts grid, with what the filters read. */
export interface GridRow {
  receipt: ReceiptRef;
  when: string;
  day: string;
  hour: number | null;
  lane: string;
  cashier: string;
  cashierName: string;
  item: string;
  around: { t: string; tag: TagTone } | null;
  amount: number;
}

/** One slide of a carousel: its tab, what it says, and its evidence. */
export interface Slide {
  key: string;
  label: string;
  claim: string;
  sub: string;
  blocks: Evidence[];
}

/** One step's board: the finding card, the lower card's slides and the right-hand card's slides. */
export interface Board {
  verdict?: "holds" | "doesnt";
  claim: string;
  fig: string;
  figSub: string;
  figHot: boolean;
  checks?: Check[];
  rowsTitle: string;
  rows: BoardRow[];
  lower: Slide[];
  slides: Slide[];
  /** The row picked before anyone clicks. */
  defaultPick: string;
  /** The right-hand slide shown before a row is picked, where it is not the picked row's. */
  defaultSlide?: string;
}

/** One step of an investigation, as the evidence file takes it. */
export interface EvidenceStep {
  title: string;
  board: Board;
}

/** Everything a step reads: both stores' events and lines, the paid outs, and names. */
export interface InvestigationData {
  type: string;
  metric: "amount" | "qty";
  mine: StoreSide;
  theirs: StoreSide;
  /** yyyy-mm-dd of the week's first day. */
  weekStart: string;
  usualStart: string;
}

/** One store's side of an investigation. */
export interface StoreSide {
  storeid: number;
  name: string;
  short: string;
  /** This week's events of the type, training receipts left out. */
  week: LpEvent[];
  /** The two weeks before. */
  usual: LpEvent[];
  /** Every exception line this week, for what came around the events. */
  allWeek: ExceptionLine[];
  paidOuts: LpPaidOut[];
  /** Training receipts left out this week. */
  training: number;
  /** No Sales that opened or closed a cashier's day this week, counted apart from the figures. */
  shiftNoSales: Set<string>;
}
