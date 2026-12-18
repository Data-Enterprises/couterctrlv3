// Interfaces
import type { DeskSection } from "../../../../../features/dev/devTicketsSlice";

/** The desk's parts, as the header's switch shows them. */
export const DESK_SECTIONS: { key: DeskSection; label: string }[] = [
  { key: "queue", label: "Queue" },
  { key: "closed", label: "Closed" },
  { key: "techs", label: "Techs" },
];
