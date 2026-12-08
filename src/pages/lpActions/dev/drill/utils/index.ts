// Interfaces
import type { DrillPreset } from "../interfaces";

/** The drill export's presets: shortcuts to the same cuts Custom ticks, writing the same file. */
export const DRILL_PRESETS: DrillPreset[] = [
  {
    id: "time",
    label: "Time patterns",
    description:
      "Day of week, week and hour — whether this is a habit, a spike or a shift.",
    facets: ["dow", "week", "hour"],
  },
  {
    id: "place",
    label: "Register and payment",
    description:
      "Lane and tender type — where it happened and how it was paid.",
    facets: ["lane", "tender"],
  },
  {
    id: "items",
    label: "Items",
    description: "Every item behind these exceptions, by units and amount.",
    facets: ["item"],
  },
  {
    id: "everything",
    label: "Everything",
    description: "All six cuts in one file, stacked and labelled by cut.",
    facets: ["dow", "week", "lane", "hour", "item", "tender"],
  },
];
