// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../interfaces/itemComps";

/** The two lists, in order. */
export const SIDES: Side[] = ["A", "B"];

export const METRIC_CHOICES: { value: CompMetric; label: string }[] = [
  { value: "sales", label: "Sales" },
  { value: "qty", label: "Qty" },
];
