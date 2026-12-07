// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../interfaces/itemComps";

/** The two lists, in order. */
export const SIDES: Side[] = ["A", "B"];

export const METRIC_CHOICES: { value: CompMetric; label: string }[] = [
  { value: "sales", label: "Sales" },
  { value: "qty", label: "Qty" },
];

/** The rule under a list's name, in its colour. */
export const SIDE_RULE: Record<Side, string> = { A: "border-brand_navy", B: "border-compare_b" };
