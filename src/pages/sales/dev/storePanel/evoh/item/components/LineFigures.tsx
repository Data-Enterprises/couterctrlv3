// Utils
import { amount, money } from "../../utils/format";

// Interfaces
import type { MovementLine } from "../interfaces";

interface LineFiguresProps {
  line: MovementLine;
  weighed: boolean;
}

/** A week's or a day's four figures, a weight without its lb. A dash is none received or none sold; a
 *  count below zero is in red. */
const LineFigures = ({ line, weighed }: LineFiguresProps) => (
  <>
    <span className="text-right">{line.received ? amount(line.received, weighed, false) : "—"}</span>
    <span className="text-right">{line.sold ? amount(line.sold, weighed, false) : "—"}</span>
    <span className="text-right">{line.price === null ? "—" : money(line.price)}</span>
    <span className={`text-right ${line.count < 0 ? "text-severity_critical_text" : ""}`}>
      {amount(line.count, weighed, false)}
    </span>
  </>
);

export default LineFigures;
