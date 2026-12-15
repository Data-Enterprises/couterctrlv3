import { describe, expect, it } from "vitest";
import type { TicketTech } from "@/api/tickets";
import { codeProblem, rosterSummary, techChanges, techGroups, techMatches } from "@/pages/tickets/dev/desk/techs/utils";

const tech = (over: Partial<TicketTech> = {}): TicketTech => ({
  tech_id: 1,
  userid: 11,
  tech_code: "TECH-001",
  display_name: "Stephen Tech",
  is_active: true,
  created_at: "2026-10-01T00:00:00Z",
  username: "snelson",
  user_level: 9,
  user_active: 1,
  name: "Stephen Tech",
  ticket_count: 0,
  ...over,
});

describe("the roster's helpers", () => {
  it("finds a tech by name, username or code", () => {
    expect(techMatches(tech(), "snel")).toBe(true);
    expect(techMatches(tech(), "tech-001")).toBe(true);
    expect(techMatches(tech(), "erica")).toBe(false);
  });

  it("groups Active before Inactive, each by name", () => {
    const groups = techGroups([
      tech({ tech_id: 2, name: "Zed", is_active: false }),
      tech({ tech_id: 3, name: "Erica" }),
      tech({ tech_id: 4, name: "Bea" }),
    ]);
    expect(groups.map((g) => [g.name, g.techs.map((t) => t.name)])).toEqual([
      ["Active", ["Bea", "Erica"]],
      ["Inactive", ["Zed"]],
    ]);
  });

  it("sums up the roster", () => {
    expect(rosterSummary([tech({ ticket_count: 3 }), tech({ is_active: false, ticket_count: 0 })])).toBe(
      "1 active | 1 inactive | 3 tickets held",
    );
    expect(rosterSummary([tech({ ticket_count: 1 })])).toBe("1 active | 1 ticket held");
  });

  it("blocks a code another tech has, and only warns about one off the pattern", () => {
    const techs = [tech(), tech({ tech_id: 2, tech_code: "TECH-006" })];
    expect(codeProblem("tech-006", techs, 1)).toEqual({ text: "That code is already in use.", blocks: true });
    expect(codeProblem("4", techs, 1)).toEqual({ text: "Codes follow TECH-###. TECH-007 is free.", blocks: false });
    expect(codeProblem("TECH-001", techs, 1)).toBeNull();
    expect(codeProblem(" ", techs, 1)?.blocks).toBe(true);
  });

  it("sends only what changed", () => {
    expect(techChanges(tech(), "Stephen Tech", "TECH-001", true)).toEqual({});
    expect(techChanges(tech(), "Steve", "TECH-001", false)).toEqual({ display_name: "Steve", is_active: false });
    expect(techChanges(tech(), "", "TECH-002", true)).toEqual({ tech_code: "TECH-002" });
  });
});
