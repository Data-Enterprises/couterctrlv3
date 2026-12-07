// Utils
import { CUSTOM_DIMS } from "../../../utils/customExport";
import { ALL_TYPES } from "../../../utils/lines";

// Interfaces
import type { InvestigationKind, InvestigationPreset } from "../interfaces";

/** The preset holding every receipt, beside the steps. */
export const RECEIPTS_PRESET = "every-receipt";

/** Each investigation's presets: its steps in the order they run, then its receipts. */
export const INVESTIGATION_PRESETS: Record<InvestigationKind, InvestigationPreset[]> = {
  store: [
    { id: "summary", label: "Summary", what: "The finding, its checks, how the gap splits and the money that went out" },
    { id: "where", label: "Where", what: "Hours, lanes, days and cashiers against the other store" },
    { id: "receipts", label: "Windows", what: "Each window with its receipts, against the other store's same hours" },
    { id: "handoff", label: "Hand-off", what: "Who gets each list and what is on it" },
    { id: RECEIPTS_PRESET, label: "Receipts", what: "Date, time, lane, cashier, receipt, items, what came around it and amount" },
  ],
  cashier: [
    { id: "summary", label: "Summary", what: "The finding, its checks, where it shows and their weeks" },
    { id: "when", label: "When", what: "Each window with its receipts, against the other cashiers on the same lane and hours" },
    { id: "what", label: "Where and what", what: "Lane, items, refunds, and discounts and coupons, against the other cashiers" },
    { id: "handoff", label: "Hand-off", what: "The coaching points, and who gets each list" },
    { id: RECEIPTS_PRESET, label: "Receipts", what: "Date, time, lane, cashier, receipt, items, what came around it and amount" },
  ],
};

/** What an investigation's custom export can group by: not the cashier when it is about one, nor the type when it reads one. */
export const customChoices = (kind: InvestigationKind, type: string) =>
  CUSTOM_DIMS.filter((d) => (d.key !== "cashier" || kind === "store") && (d.key !== "type" || type === ALL_TYPES));
