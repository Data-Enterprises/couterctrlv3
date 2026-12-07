// Utils
import { escCsv, rowsToCsv } from "../../../../../../utils/csvExport";
import { DISCLAIMER, fig } from "../../../utils/csv";

// Interfaces
import type { Cell, Evidence, EvidenceStep, Slide } from "../../interfaces";

/** A cell's words; a link to another screen has none in a file. */
const textOf = (c: Cell): string => {
  const t = typeof c === "string" ? c : c.t;
  return t.endsWith("›") ? "" : t;
};

/** A heading line, blank parts left out. */
const heading = (...parts: string[]): string => escCsv(parts.filter(Boolean).join(" | "));

/** One piece of evidence as CSV lines: the same figures and words its chart or table shows. */
const blockLines = (b: Evidence): string[] => {
  switch (b.kind) {
    case "bars": {
      const name = (tone: "mine" | "theirs" | "tick") => b.key.find((k) => k.tone === tone)?.label;
      const theirs = name("theirs");
      const tick = name("tick");
      return [
        heading(b.title),
        rowsToCsv(
          [b.firstHead, name("mine") ?? "", ...(theirs ? [theirs] : []), ...(tick ? [tick] : [])],
          b.rows.map((r) => [
            r.sub ? `${r.label} (${r.sub})` : r.label,
            r.aText,
            ...(theirs ? [r.bText ?? ""] : []),
            ...(tick ? [fig(r.tick)] : []),
          ]),
        ),
        ...(b.note ? [heading(b.note)] : []),
      ];
    }
    case "pair":
      return [rowsToCsv(["", ...(b.boxes[0]?.stats.map((s) => s.label) ?? [])], b.boxes.map((x) => [x.title, ...x.stats.map((s) => s.value)]))];
    case "table":
      return [
        ...(b.title ? [heading(b.title)] : []),
        rowsToCsv(b.head, b.rows.map((r) => r.cells.map(textOf))),
        ...(b.note ? [heading(b.note)] : []),
      ];
    case "share":
      return [heading(b.title), ...b.stores.map((s) => rowsToCsv([s.name, ...s.segs.map((g) => g.label)], []))];
    case "facts":
      return b.rows.map((r) => rowsToCsv([r.k, r.v], []));
    case "grid":
      return [
        rowsToCsv(
          ["Receipt", "Date", "When", "Lane", ...(b.showCashier ? ["Cashier"] : []), "Item", "Around it", "Amount"],
          b.rows.map((r) => [
            r.receipt.number,
            r.day,
            r.when,
            r.lane,
            ...(b.showCashier ? [r.cashierName] : []),
            r.item,
            r.around?.t ?? "",
            fig(r.amount),
          ]),
        ),
      ];
    // Links only lead to another screen.
    case "links":
      return [];
  }
};

/** A slide: its name and what it says, then its evidence. */
const slideLines = (step: string, s: Slide): string[] => {
  const blocks = s.blocks.map(blockLines).filter((l) => l.length);
  return ["", heading(step, s.label), ...[s.claim, s.sub].filter(Boolean).map((t) => heading(t)), ...blocks.flat()];
};

/** A step: its finding, its checks, the rows under them, and every slide of both cards. */
const stepLines = ({ title, board }: EvidenceStep): string[] => [
  "",
  "",
  heading(title.toUpperCase()),
  heading(`${board.verdict === "holds" ? "It holds. " : board.verdict === "doesnt" ? "Not as the totals put it. " : ""}${board.claim}`),
  heading(`${board.fig} ${board.figSub}`),
  ...(board.checks?.length
    ? ["", rowsToCsv(["Check", "Answer", "Points to"], board.checks.map((c) => [c.q, c.a, c.state === "look" ? "Somewhere to look" : "Ruled out"]))]
    : []),
  "",
  rowsToCsv([board.rowsTitle, "", "", ""], board.rows.map((r) => [r.label, r.detail, r.share, r.fig])),
  ...[...board.slides, ...board.lower].flatMap((s) => slideLines(title, s)),
];

/**
 * An investigation's evidence as one file: what it is about, then every step with its finding, checks and each slide's
 * figures, as the screen shows them, closing on what the data can and cannot say.
 */
export const evidenceCsv = (about: string[], steps: EvidenceStep[]): string =>
  [...about.map((a) => heading(a)), ...steps.flatMap(stepLines), "", heading(DISCLAIMER)].join("\n");
