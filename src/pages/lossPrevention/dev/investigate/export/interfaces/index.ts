/** Which investigation is being exported. */
export type InvestigationKind = "store" | "cashier";

/** One list an investigation's presets offer: a step by its key, or every receipt. */
export interface InvestigationPreset {
  id: string;
  label: string;
  what: string;
}
