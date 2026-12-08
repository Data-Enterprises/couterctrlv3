// Interfaces
import type { FacetKey } from "../facetModel";

/** A ready-made export of the drill: the cuts that answer one question. */
export interface DrillPreset {
  id: string;
  label: string;
  description: string;
  facets: FacetKey[];
}
