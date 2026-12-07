// Utils
import { escCsv, rowsToCsv } from "../../../../../../utils/csvExport";
import { fig } from "../../../utils/csv";

// Interfaces
import type { Board, Cell, Evidence, Slide } from "../../interfaces";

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
    // Every receipt is a preset of its own, and links only lead to another screen.
    case "grid":
    case "links":
      return [];
  }
};

/** A slide: its name and what it says, then its evidence. */
const slideLines = (step: string, s: Slide): string[] => {
  const blocks = s.blocks.map(blockLines).filter((l) => l.length);
  return ["", heading(step, s.label), ...[s.claim, s.sub].filter(Boolean).map((t) => heading(t)), ...blocks.flat()];
};

/** A step as CSV: its finding, its checks, the rows under them, and every slide of both cards, as the screen shows them. */
export const stepCsv = (title: string, board: Board): string =>
  [
    heading(`${board.verdict === "holds" ? "It holds. " : board.verdict === "doesnt" ? "Not as the totals put it. " : ""}${board.claim}`),
    heading(`${board.fig} ${board.figSub}`),
    ...(board.checks?.length
      ? ["", rowsToCsv(["Check", "Answer", "Points to"], board.checks.map((c) => [c.q, c.a, c.state === "look" ? "Somewhere to look" : "Ruled out"]))]
      : []),
    "",
    rowsToCsv([board.rowsTitle, "", "", ""], board.rows.map((r) => [r.label, r.detail, r.share, r.fig])),
    ...[...board.slides, ...board.lower].filter((s) => !s.blocks.some((b) => b.kind === "grid")).flatMap((s) => slideLines(title, s)),
  ].join("\n");
