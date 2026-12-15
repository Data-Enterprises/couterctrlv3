// Utils
import { parseServerTime } from "../../../utils/ticketsUtils";
import { nextTechCode } from "./techCodes";

// Interfaces
import type { TicketTech } from "../../../../../../api/tickets";
import type { CodeProblem, TechChanges, TechGroup } from "../interfaces";

/** Record and Holding sit as cards on the panel: Sales Summary's card, with the navy shadow. */
export const TECH_CARD = "rounded-[10px] border border-brand_line bg-brand_paper shadow-card";

/** How the desk writes a code. */
export const TECH_CODE_PATTERN = /^TECH-\d{3}$/;

/** Name, username or code: whichever somebody has in their head. */
export const techMatches = (tech: TicketTech, query: string): boolean => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [tech.username, tech.display_name, tech.name, tech.tech_code]
    .filter(Boolean)
    .some((v) => String(v).toLowerCase().includes(q));
};

/** Active, then Inactive, each by name; empty groups dropped. */
export const techGroups = (techs: TicketTech[]): TechGroup[] => {
  const byName = (a: TicketTech, b: TicketTech) => a.name.localeCompare(b.name);
  return [
    { name: "Active", techs: techs.filter((t) => t.is_active).sort(byName) },
    { name: "Inactive", techs: techs.filter((t) => !t.is_active).sort(byName) },
  ].filter((g) => g.techs.length > 0);
};

/** "6 active | 1 inactive | 10 tickets held". */
export const rosterSummary = (techs: TicketTech[]): string => {
  const active = techs.filter((t) => t.is_active).length;
  const inactive = techs.length - active;
  const held = techs.reduce((n, t) => n + t.ticket_count, 0);
  return [
    `${active} active`,
    inactive ? `${inactive} inactive` : "",
    `${held} ${held === 1 ? "ticket" : "tickets"} held`,
  ]
    .filter(Boolean)
    .join(" | ");
};

/** When a tech joined, as "Oct 26, 2026". */
export const addedText = (iso: string): string => {
  const at = parseServerTime(iso);
  return Number.isNaN(at)
    ? ""
    : new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

/** A code another tech has blocks Save; one off the TECH-### pattern only gets a word. */
export const codeProblem = (code: string, techs: TicketTech[], techId: number): CodeProblem | null => {
  const c = code.trim();
  if (!c) return { text: "A tech needs a code.", blocks: true };
  if (techs.some((t) => t.tech_id !== techId && (t.tech_code ?? "").toLowerCase() === c.toLowerCase())) {
    return { text: "That code is already in use.", blocks: true };
  }
  if (!TECH_CODE_PATTERN.test(c)) {
    return { text: `Codes follow TECH-###. ${nextTechCode(techs)} is free.`, blocks: false };
  }
  return null;
};

/** What a Save sends: only the fields that changed. A cleared name is left as it was. */
export const techChanges = (tech: TicketTech, name: string, code: string, active: boolean): TechChanges => ({
  ...(name.trim() && name.trim() !== (tech.display_name ?? "") ? { display_name: name.trim() } : {}),
  ...(code.trim() !== (tech.tech_code ?? "") ? { tech_code: code.trim() } : {}),
  ...(active !== tech.is_active ? { is_active: active } : {}),
});
